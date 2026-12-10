"use client";

import { useState } from "react";
import { Icon } from "../icons";

type Area = { region: string; province: string; locality: string };
export type Hotline = Area & {
  id: string;
  service: string;
  district: string;
  name: string;
  numbers: string[];
  address?: string;
  coverage?: string;
  sources: { label: string; url: string; checkedOn?: string }[];
};

const services = ["Fire", "Crime", "Rescue", "Medical Emergency", "Roadside", "Power & Utilities"];
const initial = { region: "", province: "", locality: "", service: "", query: "" };
const pageSize = 24;
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const options = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "en-PH"));

function Select({ label, value, items, placeholder, onChange, disabled }: {
  label: string;
  value: string;
  items: string[];
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="directory-label">{label}
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {items.map((item) => <option key={item}>{item}</option>)}
      </select>
    </label>
  );
}

export function Directory({ areas, records, pending }: { areas: Area[]; records: Hotline[]; pending: boolean }) {
  const [filters, setFilters] = useState(initial);
  const [limit, setLimit] = useState(pageSize);
  const { region, province, locality, service, query } = filters;
  const regional = areas.filter((area) => area.region === region);
  const provinces = options(regional.map((area) => area.province));
  const localities = options(regional.filter((area) => area.province === province).map((area) => area.locality));
  const terms = fold(query.trim()).split(/\s+/).filter(Boolean);
  const scoped = records.filter((record) =>
    (!region || record.region === region) &&
    (!province || record.province === province) &&
    (!locality || record.locality === locality));
  const applicableServices = pending ? services : options(scoped.map((record) => record.service));
  const matches = scoped.filter((record) =>
    (!service || record.service === service) &&
    terms.every((term) => fold([record.name, record.region, record.province, record.locality, record.district, record.service, record.address, record.coverage, ...record.numbers].join(" ")).includes(term)));
  const update = (change: Partial<typeof initial>) => {
    setFilters({ ...filters, ...change });
    setLimit(pageSize);
  };

  return (
    <section className="directory" aria-label="Hotline directory">
      <div className="card directory-filter">
        <div className="directory-tools">
          <label className="directory-label directory-search">Search directory
            <input type="search" value={query} placeholder="Search by agency, place, or phone number" onChange={(event) => update({ query: event.target.value })} />
          </label>
          <button type="button" className="button button-secondary" onClick={() => { setFilters(initial); setLimit(pageSize); }}>Reset filters</button>
        </div>
        <div className="directory-selects">
          <Select label="Region" value={region} items={options(areas.map((area) => area.region))} placeholder="All regions" onChange={(value) => update({ region: value, province: "", locality: "", service: "" })} />
          <Select label="Province" value={province} items={provinces} disabled={!provinces.length} placeholder={region && !provinces.length ? "No province needed" : "All provinces"} onChange={(value) => update({ province: value, locality: "", service: "" })} />
          <Select label="City or municipality" value={locality} items={localities} disabled={!localities.length} placeholder={region && provinces.length && !province ? "Select a province first" : "All cities and municipalities"} onChange={(value) => update({ locality: value, service: "" })} />
          <Select label="Emergency service" value={service} items={applicableServices} disabled={!applicableServices.length} placeholder="All services" onChange={(value) => update({ service: value })} />
        </div>
      </div>
      <p className="directory-count" role="status">{matches.length.toLocaleString("en-PH")} {matches.length === 1 ? "result" : "results"}{matches.length > limit ? ` · Showing ${limit}` : ""}</p>
      {matches.length ? <>
        <ul className="directory-results">
          {matches.slice(0, limit).map((record) => (
            <li key={record.id} className="card hotline-card">
              <p>{[record.locality, record.province, record.region].filter(Boolean).join(" · ")}</p>
              <h3>{record.name}</h3>
              <p>{record.service} · {record.district}</p>
              <ul aria-label="Phone numbers">{record.numbers.map((number) => <li key={number}>{number}</li>)}</ul>
              {record.address && <p><strong>Address</strong> {record.address}</p>}
              {record.coverage && <p><strong>Service area</strong> {record.coverage}</p>}
              <ul aria-label="Published sources">{record.sources.map((source) => (
                <li key={source.url}><a className="text-link" href={source.url}>{source.label} <Icon name="external" size={14} /></a>
                  {source.checkedOn && <p><time dateTime={source.checkedOn}>Source checked {source.checkedOn}</time></p>}
                </li>
              ))}</ul>
            </li>
          ))}
        </ul>
        {matches.length > limit && <button type="button" className="button button-secondary load-more" onClick={() => setLimit(limit + pageSize)}>Show more results</button>}
      </> : (
        <div className="card directory-empty">
          <span className="icon-box"><Icon name="search" /></span>
          <h3>{pending ? "Local hotline sources are pending review" : "No matching contacts"}</h3>
          <p>{pending ? "The directory will show entries after the release data and its source links are approved." : "Try another search term or reset the filters to broaden your results."}</p>
        </div>
      )}
    </section>
  );
}
