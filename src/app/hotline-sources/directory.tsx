"use client";

import { useEffect, useId, useRef, useState } from "react";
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
  facilityDirectory?: boolean;
  sources: { label: string; url: string; checkedOn?: string; publishedOn?: string; numbers?: string[] }[];
};

const services = ["Crime", "Fire", "Medical Emergency", "Power & Utilities", "Rescue", "Roadside"];
const initial = { region: "", province: "", locality: "", service: "", query: "" };
const pageSizes = [10, 24, 50, 100];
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

export function Directory({ areas, records }: { areas: Area[]; records: Hotline[] }) {
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersId = useId();
  const controls = useRef<HTMLDivElement>(null);
  const resultSummary = useRef<HTMLParagraphElement>(null);
  const tableScroll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = controls.current;
    const directory = bar?.parentElement;
    if (!bar || !directory) return;

    const updateControlsHeight = () => {
      directory.style.setProperty("--directory-controls-height", `${bar.getBoundingClientRect().height}px`);
    };
    const observer = new ResizeObserver(updateControlsHeight);
    observer.observe(bar, { box: "border-box" });
    updateControlsHeight();
    return () => observer.disconnect();
  }, []);
  const { region, province, locality, service, query } = filters;
  const activeFilterCount = [region, province, locality, service].filter(Boolean).length;
  const regional = areas.filter((area) => area.region === region);
  const provinces = options(regional.map((area) => area.province));
  const localities = options(regional.filter((area) => area.province === province).map((area) => area.locality));
  const terms = fold(query.trim()).split(/\s+/).filter(Boolean);
  const scoped = records.filter((record) =>
    (!region || record.region === region) &&
    (!province || record.province === province) &&
    (!locality || record.locality === locality));
  const matches = scoped.filter((record) =>
    (!service || record.service === service) &&
    terms.every((term) => fold([record.name, record.region, record.province, record.locality, record.district, record.service, record.address, record.coverage, ...record.numbers].join(" ")).includes(term)));
  const pageCount = Math.ceil(matches.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const firstResult = (currentPage - 1) * pageSize;
  const lastResult = Math.min(firstResult + pageSize, matches.length);
  const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount])]
    .filter((number) => number >= 1 && number <= pageCount);
  const place = locality || province || region || "Luzon";
  const update = (change: Partial<typeof initial>) => {
    setFilters({ ...filters, ...change });
    setPage(1);
    tableScroll.current?.scrollTo({ top: 0 });
  };
  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
    tableScroll.current?.scrollTo({ top: 0 });
  };
  const goToPage = (number: number) => {
    setPage(number);
    tableScroll.current?.scrollTo({ top: 0 });
    resultSummary.current?.focus();
  };

  return (
    <section className="directory" aria-label="Hotline directory">
      <div className="card directory-controls" ref={controls}>
        <div className="directory-tools">
          <label className="directory-label directory-search">Search directory
            <input type="search" value={query} placeholder="Name, place, phone" onChange={(event) => update({ query: event.target.value })} />
          </label>
          <button type="button" className="button button-secondary directory-filter-toggle" aria-expanded={filtersOpen} aria-controls={filtersId} onClick={() => setFiltersOpen(!filtersOpen)}>
            <Icon name="filter" size={17} /> Filters{activeFilterCount > 0 && ` (${activeFilterCount})`}
          </button>
        </div>
        <div id={filtersId} className="directory-filter-panel" data-expanded={filtersOpen}>
          <div className="directory-selects">
            <Select label="Region" value={region} items={options(areas.map((area) => area.region))} placeholder="All regions" onChange={(value) => update({ region: value, province: "", locality: "" })} />
            <Select label="Province" value={province} items={provinces} disabled={!provinces.length} placeholder={region && !provinces.length ? "No province needed" : "All provinces"} onChange={(value) => update({ province: value, locality: "" })} />
            <Select label="City or municipality" value={locality} items={localities} disabled={!localities.length} placeholder={region && provinces.length && !province ? "Select a province first" : "All cities and municipalities"} onChange={(value) => update({ locality: value })} />
            <Select label="Emergency service" value={service} items={services} placeholder="All services" onChange={(value) => update({ service: value })} />
          </div>
          <div className="directory-filter-actions">
            <label className="directory-label directory-page-size">Rows per page
              <select value={pageSize} onChange={(event) => changePageSize(Number(event.target.value))}>
                {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </label>
            <button type="button" className="button button-secondary directory-reset" onClick={() => update(initial)}>Reset filters</button>
          </div>
        </div>
      </div>
      <div className="directory-results-bar">
        <p className="directory-count" ref={resultSummary} role="status" tabIndex={-1}>
          {matches.length.toLocaleString("en-PH")} {matches.length === 1 ? "result" : "results"}
          {pageCount > 1 && ` · Showing ${firstResult + 1}–${lastResult} · Page ${currentPage} of ${pageCount}`}
        </p>
      </div>
      {matches.length ? <>
        <p className="table-scroll-hint">Scroll the table to see more columns.</p>
        <div className="card hotline-table-scroll" ref={tableScroll} role="region" aria-label="Hotline results" tabIndex={0}>
          <table className="hotline-table" aria-label="Published hotline contacts">
            <thead><tr>
              <th scope="col">Contact</th>
              <th scope="col">Location</th>
              <th scope="col">Service</th>
              <th scope="col">Phone numbers</th>
              <th scope="col">Sources</th>
            </tr></thead>
            <tbody>
              {matches.slice(firstResult, lastResult).map((record) => (
                <tr key={record.id}>
                  <th scope="row">
                    {record.name}
                    {record.facilityDirectory && <p>Published facility contact</p>}
                  </th>
                  <td>
                    <strong>{record.locality || record.province || record.region}</strong>
                    <p>{[record.locality && record.province, (record.locality || record.province) && record.region].filter(Boolean).join(" · ")}</p>
                    {record.district && <p>{record.district}</p>}
                    {record.address && <p><strong>Address</strong> {record.address}</p>}
                    {record.coverage && <p><strong>Service area</strong> {record.coverage}</p>}
                  </td>
                  <td>{record.service}</td>
                  <td><ul className="hotline-numbers" role="list" aria-label="Phone numbers">{record.numbers.map((number) => <li key={number}>{number}</li>)}</ul></td>
                  <td><ul className="hotline-source-list" role="list" aria-label="Published sources">{record.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url}>{source.label}</a>
                      {source.numbers && record.sources.length > 1 && <p>Lists {source.numbers.join(", ")}</p>}
                      <p>{source.publishedOn ? <time dateTime={source.publishedOn}>Source dated {source.publishedOn}</time> : "Publication date unavailable"}</p>
                      {source.checkedOn && <p><time dateTime={source.checkedOn}>Link checked {source.checkedOn}</time></p>}
                    </li>
                  ))}</ul></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pageCount > 1 && (
          <nav className="directory-pagination" aria-label="Hotline results pages">
            <button type="button" className="button button-secondary" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>Previous</button>
            <div className="directory-page-numbers">
              {pages.map((number, index) => (
                <span key={number}>
                  {index > 0 && number - pages[index - 1] > 1 && <span className="directory-page-gap" aria-hidden="true">…</span>}
                  <button type="button" className={number === currentPage ? "button button-primary" : "button button-secondary"} aria-label={`Page ${number}`} aria-current={number === currentPage ? "page" : undefined} onClick={() => goToPage(number)}>{number}</button>
                </span>
              ))}
            </div>
            <button type="button" className="button button-secondary" disabled={currentPage === pageCount} onClick={() => goToPage(currentPage + 1)}>Next</button>
          </nav>
        )}
      </> : (
        <div className="card directory-empty">
          <h2>No matching published contacts</h2>
          <p>{service && !terms.length ? `There are no source-backed listings for ${service} in ${place} yet. Try a wider area or choose another service.` : "Try another search or clear the filters. Some areas and services do not have a matching online source yet."}</p>
        </div>
      )}
    </section>
  );
}
