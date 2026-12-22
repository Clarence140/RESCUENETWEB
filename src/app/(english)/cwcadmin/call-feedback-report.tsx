import "server-only";
import { readMobileCallFeedback, callFeedbackFilters, type CallFeedbackResponse } from "../../../lib/mobile-call-feedback";
import type { Firestore } from "firebase-admin/firestore";
import snapshot from "../../hotline-sources/snapshot.json";

const responseLabels: Record<CallFeedbackResponse, string> = {
  reached: "Reached",
  no_answer: "No answer",
  wrong_number: "Wrong or unrelated",
  did_not_call: "Did not call",
};
const formatNumber = new Intl.NumberFormat("en-PH");
const areaSnapshot = snapshot as { areas: Array<{ region: string; province: string; locality: string }> };
const areaValues = (key: "region" | "province") => [...new Set(areaSnapshot.areas.map((area) => area[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
const regionOptions = areaValues("region");
const provinceOptions = areaValues("province");
const serviceOptions = ["Fire", "Rescue", "Crime", "Medical Emergency", "Power & Utilities", "Roadside"];

type Search = Record<string, string | string[] | undefined>;

export async function CallFeedbackReport({ db, search }: { db: Firestore; search: Search }) {
  const filters = callFeedbackFilters(search);
  const report = await readMobileCallFeedback(db, filters).catch(() => null);
  const totalFor = (counts: Record<CallFeedbackResponse, number>) =>
    counts.reached + counts.no_answer + counts.wrong_number + counts.did_not_call;
  const totals = report?.rows.reduce((sum, row) => ({
    reached: sum.reached + row.counts.reached,
    no_answer: sum.no_answer + row.counts.no_answer,
    wrong_number: sum.wrong_number + row.counts.wrong_number,
    did_not_call: sum.did_not_call + row.counts.did_not_call,
  }), { reached: 0, no_answer: 0, wrong_number: 0, did_not_call: 0 });

  return (
    <section className="card admin-panel admin-report" aria-labelledby="call-feedback-title">
      <div className="admin-panel-heading">
        <h2 id="call-feedback-title">Call feedback reports</h2>
      </div>
      <p className="admin-note">These are voluntary user reports, not verified call outcomes. Review the source before changing a hotline. Counts use the service area shown on the hotline card, not the caller’s GPS.</p>
      <form className="admin-inbox-filters" action="/cwcadmin/call-feedback">
        <label>Region
          <select name="region" defaultValue={filters.region}>
            <option value="">All regions</option>
            {regionOptions.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>Province
          <select name="province" defaultValue={filters.province}>
            <option value="">All provinces</option>
            {provinceOptions.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>City or municipality
          <input name="city" defaultValue={filters.city} maxLength={100} />
        </label>
        <label>District
          <input name="district" defaultValue={filters.district} maxLength={100} />
        </label>
        <label>Service
          <select name="service" defaultValue={filters.service}>
            <option value="">All services</option>
            {serviceOptions.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>Period
          <select name="period" defaultValue={filters.period}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </label>
        <button className="button button-primary">Apply filters</button>
      </form>
      {!report ? <p className="admin-inbox-empty" role="alert">Call feedback data is temporarily unavailable.</p>
        : report.rows.length === 0 ? <p className="admin-inbox-empty">No call feedback matches these filters.</p>
          : <>
            {totals && <dl className="admin-breakdown" aria-label="Response totals">
              {Object.entries(responseLabels).map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{formatNumber.format(totals[key as CallFeedbackResponse])}</dd></div>)}
              <div><dt>Total responses</dt><dd>{formatNumber.format(Object.values(totals).reduce((sum, value) => sum + value, 0))}</dd></div>
            </dl>}
            <div className="card admin-table-wrap">
              <table className="admin-table">
                <thead><tr>
                  <th scope="col">Region</th><th scope="col">Province</th><th scope="col">City / municipality</th><th scope="col">District</th>
                  <th scope="col">Service and hotline</th><th scope="col">Number</th>
                  {Object.values(responseLabels).map((label) => <th scope="col" key={label}>{label}</th>)}<th scope="col">Total</th>
                </tr></thead>
                <tbody>{report.rows.map((row) => (
                  <tr key={row.contactKey}>
                    <td>{row.region}</td><td>{row.province || "Not applicable"}</td><td>{row.city}</td><td>{row.district || "Not specified"}</td>
                    <th scope="row">{row.service}<br />{row.hotlineName}</th><td>{row.hotlineNumber}</td>
                    {Object.keys(responseLabels).map((key) => <td key={key}>{formatNumber.format(row.counts[key as CallFeedbackResponse])}</td>)}
                    <td>{formatNumber.format(totalFor(row.counts))}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="admin-note">Totals combine weekly counts for each hotline contact during the selected period. {report.limited ? "The report reached its 5,000-row read cap; narrow the period or filters." : `${report.rows.length} hotline contacts with reports.`}</p>
          </>}
    </section>
  );
}
