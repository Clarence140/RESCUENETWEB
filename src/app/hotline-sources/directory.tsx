"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "../icons";
import { dateLocale, translator, type Language } from "../language";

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

const filipinoServices: Record<string, string> = {
  Crime: "Pulis",
  Fire: "Sunog",
  "Medical Emergency": "Medical emergency",
  "Power & Utilities": "Kuryente at iba pang utility",
  Rescue: "Rescue",
  Roadside: "Tulong sa kalsada",
};
const services = Object.keys(filipinoServices);
const initial = { region: "", province: "", locality: "", service: "", query: "" };
const pageSizes = [10, 24, 50, 100];
const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const options = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "en-PH"));

function Select({ label, value, items, placeholder, onChange, disabled, itemLabel }: {
  label: string;
  value: string;
  items: string[];
  placeholder: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  itemLabel?: (item: string) => string;
}) {
  const id = useId();
  return (
    <div className="directory-label">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {items.map((item) => <option key={item} value={item}>{itemLabel ? itemLabel(item) : item}</option>)}
      </select>
    </div>
  );
}

export function Directory({ areas, records, language }: { areas: Area[]; records: Hotline[]; language: Language }) {
  const t = translator(language);
  const serviceLabel = (service: string) => t(service, filipinoServices[service] ?? service);
  const locale = dateLocale(language);
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersId = useId();
  const pageSizeId = useId();
  const controls = useRef<HTMLDivElement>(null);
  const filterToggle = useRef<HTMLButtonElement>(null);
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
  const matches = scoped.filter((record) => {
    if (service && record.service !== service) return false;
    if (!terms.length) return true;
    const searchable = fold([record.name, record.region, record.province, record.locality, record.district, record.service, serviceLabel(record.service), record.address, record.coverage, ...record.numbers].join(" "));
    return terms.every((term) => searchable.includes(term));
  });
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
    tableScroll.current?.scrollTo({ top: 0, left: 0 });
  };
  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
    tableScroll.current?.scrollTo({ top: 0, left: 0 });
  };
  const goToPage = (number: number) => {
    setPage(number);
    tableScroll.current?.scrollTo({ top: 0, left: 0 });
    resultSummary.current?.focus();
  };

  const toggleFilters = () => {
    setFiltersOpen(!filtersOpen);
    if (filtersOpen) return;
    requestAnimationFrame(() => {
      const bar = controls.current;
      if (bar && bar.getBoundingClientRect().top < Number.parseFloat(getComputedStyle(bar).scrollMarginBlockStart)) {
        bar.scrollIntoView({ block: "start" });
      }
    });
  };

  return (
    <section className="directory" aria-label={t("Hotline directory", "Listahan ng mga hotline")}>
      <div className="card directory-controls" ref={controls} onKeyDown={(event) => {
        if (event.key === "Escape" && filtersOpen && filterToggle.current?.offsetWidth) {
          setFiltersOpen(false);
          filterToggle.current.focus();
        }
      }}>
        <div className="directory-tools">
          <label className="directory-label directory-search">{t("Search directory", "Maghanap ng hotline")}
            <input type="search" value={query} placeholder={t("Name, place, phone", "Lugar, pangalan, #")} onChange={(event) => update({ query: event.target.value })} />
          </label>
          <button ref={filterToggle} type="button" className="button button-secondary directory-filter-toggle" aria-expanded={filtersOpen} aria-controls={filtersId} onClick={toggleFilters}>
            <Icon name={filtersOpen ? "close" : "filter"} size={17} /> <span>{filtersOpen ? t("Hide filters", "Itago ang mga filter") : t("Filters", "Mga filter")}{!filtersOpen && activeFilterCount > 0 && ` (${activeFilterCount})`}</span>
          </button>
        </div>
        <div id={filtersId} className="directory-filter-panel" data-expanded={filtersOpen}>
          <div className="directory-selects">
            <Select label={t("Region", "Rehiyon")} value={region} items={options(areas.map((area) => area.region))} placeholder={t("All regions", "Lahat ng rehiyon")} onChange={(value) => update({ region: value, province: "", locality: "" })} />
            <Select label={t("Province", "Probinsya")} value={province} items={provinces} disabled={!provinces.length} placeholder={region && !provinces.length ? t("No province needed", "Walang kailangang probinsya") : t("All provinces", "Lahat ng probinsya")} onChange={(value) => update({ province: value, locality: "" })} />
            <Select label={t("City or municipality", "Lungsod o bayan")} value={locality} items={localities} disabled={!localities.length} placeholder={region && provinces.length && !province ? t("Choose a province first", "Pumili muna ng probinsya") : t("All cities and towns", "Lahat ng lungsod at bayan")} onChange={(value) => update({ locality: value })} />
            <Select label={t("Emergency service", "Serbisyo")} value={service} items={services} placeholder={t("All services", "Lahat ng serbisyo")} itemLabel={serviceLabel} onChange={(value) => update({ service: value })} />
          </div>
          <div className="directory-filter-actions">
            <div className="directory-label">
              <label htmlFor={pageSizeId}>{t("Rows per page", "Contact kada page")}</label>
              <select id={pageSizeId} value={pageSize} onChange={(event) => changePageSize(Number(event.target.value))}>
                {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
            </div>
            <button type="button" className="button button-secondary directory-reset" onClick={() => update(initial)}>{t("Reset filters", "Alisin ang mga filter")}</button>
          </div>
        </div>
      </div>
      <div className="directory-results-bar">
        <p className="directory-count" ref={resultSummary} role="status" tabIndex={-1}>
          {matches.length.toLocaleString(locale)} {t(matches.length === 1 ? "result" : "results", "resulta")}
          {pageCount > 1 && t(
            ` · Showing ${firstResult + 1}–${lastResult} · Page ${currentPage} of ${pageCount}`,
            ` · Ipinapakita ang ${firstResult + 1}–${lastResult} · Page ${currentPage} sa ${pageCount}`,
          )}
        </p>
      </div>
      {matches.length ? <>
        <p className="table-scroll-hint">{t("Scroll the table sideways to see more columns.", "I-scroll pahalang ang table para makita ang iba pang detalye.")}</p>
        <div className="card hotline-table-scroll" ref={tableScroll} role="region" aria-label={t("Hotline results", "Mga resultang hotline")} tabIndex={0}>
          <table className="hotline-table" aria-label={t("Published hotline contacts", "Mga naka-publish na hotline")}>
            <thead><tr>
              <th scope="col">{t("Contact", "Contact")}</th>
              <th scope="col">{t("Location", "Lugar")}</th>
              <th scope="col">{t("Service", "Serbisyo")}</th>
              <th scope="col">{t("Phone numbers", "Mga numero")}</th>
              <th scope="col">{t("Sources", "Mga source")}</th>
            </tr></thead>
            <tbody>
              {matches.slice(firstResult, lastResult).map((record) => (
                <tr key={record.id}>
                  <th scope="row">
                    {record.name}
                    {record.facilityDirectory && <p>{t("Published facility contact", "Contact ng pasilidad")}</p>}
                  </th>
                  <td>
                    <strong>{record.locality || record.province || record.region}</strong>
                    <p>{[record.locality && record.province, (record.locality || record.province) && record.region].filter(Boolean).join(" · ")}</p>
                    {record.district && <p>{record.district}</p>}
                    {record.address && <p><strong>{t("Address", "Address")}</strong> {record.address}</p>}
                    {record.coverage && <p><strong>{t("Service area", "Sakop ng serbisyo")}</strong> {record.coverage}</p>}
                  </td>
                  <td>{serviceLabel(record.service)}</td>
                  <td><ul className="hotline-numbers" role="list" aria-label={t("Phone numbers", "Mga numero")}>{record.numbers.map((number) => <li key={number}>{number}</li>)}</ul></td>
                  <td><ul className="hotline-source-list" role="list" aria-label={t("Published sources", "Mga naka-publish na source")}>{record.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url}>{source.label}</a>
                      {source.numbers && record.sources.length > 1 && <p>{t("Lists", "Mga numerong nakalista")} {source.numbers.join(", ")}</p>}
                      <p>{source.publishedOn ? <time dateTime={source.publishedOn}>{t("Source dated", "Petsa ng source")} {source.publishedOn}</time> : t("Publication date unavailable", "Walang nakalagay na petsa")}</p>
                      {source.checkedOn && <p><time dateTime={source.checkedOn}>{t("Link checked", "Sinuri ang link noong")} {source.checkedOn}</time></p>}
                    </li>
                  ))}</ul></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pageCount > 1 && (
          <nav className="directory-pagination" aria-label={t("Hotline results pages", "Mga page ng resulta")}>
            <button type="button" className="button button-secondary" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>{t("Previous", "Nauna")}</button>
            <div className="directory-page-numbers">
              {pages.map((number, index) => (
                <span key={number}>
                  {index > 0 && number - pages[index - 1] > 1 && <span className="directory-page-gap" aria-hidden="true">…</span>}
                  <button type="button" className={number === currentPage ? "button button-primary" : "button button-secondary"} aria-label={`Page ${number}`} aria-current={number === currentPage ? "page" : undefined} onClick={() => goToPage(number)}>{number}</button>
                </span>
              ))}
            </div>
            <button type="button" className="button button-secondary" disabled={currentPage === pageCount} onClick={() => goToPage(currentPage + 1)}>{t("Next", "Susunod")}</button>
          </nav>
        )}
      </> : (
        <div className="card directory-empty">
          <h2>{t("No matching published contacts", "Walang tugmang hotline")}</h2>
          <p>{service && !terms.length
            ? t(`There are no source-backed listings for ${service} in ${place}. Try a wider area or choose another service.`, `Walang kumpirmadong numero para sa ${serviceLabel(service)} sa ${place}. Subukang pumili ng mas malawak na lugar o ibang serbisyo.`)
            : t("Try another search or clear the filters. Some areas and services do not have a matching online source.", "Subukang maghanap ulit o alisin ang mga filter. May mga lugar at serbisyong walang kumpirmadong numero online.")}</p>
        </div>
      )}
    </section>
  );
}
