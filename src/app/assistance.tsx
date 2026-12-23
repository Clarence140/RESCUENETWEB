import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";
import { sitePath, translator, type Language } from "./language";
import { fold, placeName, regionName, type Area, type Selection } from "./tour-places";
import s from "./assistance.module.css";

type Props = { language: Language; manual: () => void };
const unique = (items: string[]) => [...new Set(items)].sort((a, b) => a.localeCompare(b, "en-PH"));

function Phone({
  language,
  title,
  back,
  children,
}: {
  language: Language;
  title: string;
  back?: () => void;
  children: ReactNode;
}) {
  const t = translator(language);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(title);
  useEffect(() => {
    if (previous.current !== title) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.closest("section")?.scrollTo(0, 0);
      previous.current = title;
    }
  }, [title]);
  return (
    <section
      className={s.phone}
      aria-label={t("Phone simulation", "Demo ng telepono")}
      onKeyDown={(e) => {
        if (e.key === "Escape" && back) back();
      }}
    >
      <header>
        <strong>RescueNet</strong>
        <span>Demo</span>
      </header>
      <div className={s.body} key={title}>
        <div className={s.heading}>
          {back && (
            <button type="button" aria-label={t("Go back", "Bumalik sa demo")} onClick={back}>
              ←
            </button>
          )}
          <h3 tabIndex={-1} ref={heading}>
            {title}
          </h3>
        </div>
        {children}
      </div>
    </section>
  );
}

export function ManualPicker({
  language,
  areas,
  confirm,
}: {
  language: Language;
  areas: Area[];
  confirm: (p: Selection) => void;
}) {
  const t = translator(language);
  const [region, setRegion] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState<Area>();
  const [district, setDistrict] = useState("");
  const [query, search] = useState("");
  const [fromSearch, remember] = useState("");
  const regional = areas.filter((a) => a.region === region);
  const provinces = unique(regional.map((a) => a.province).filter(Boolean));
  const needsProvince = provinces.length > 0 && !province;
  const picking = city && city.districts.length > 0 && !district;
  const selected = city && {
    region: city.region,
    province: city.province,
    locality: city.locality,
    district,
  };
  const term = fold(query);
  const cities = (
    term
      ? areas.filter((a) => fold(a.locality).includes(term))
      : regional.filter((a) => a.province === province)
  ).sort((a, b) => a.locality.localeCompare(b.locality, "en-PH"));
  const title = city
    ? picking
      ? t("Choose a district", "Piliin ang distrito")
      : t("Confirm location", "Kumpirmahin ang lugar")
    : !region
      ? t("Choose location", "Pumili ng lugar")
      : needsProvince
        ? t("Choose province", "Piliin ang probinsya")
        : t("City or municipality", "Lungsod o bayan");
  function back() {
    if (district) setDistrict("");
    else if (city) {
      setCity(undefined);
      search(fromSearch);
    } else if (province) setProvince("");
    else setRegion("");
  }
  const rows = (items: string[], click: (name: string) => void) =>
    items.map((name) => (
      <button type="button" key={name} onClick={() => click(name)}>
        {language === "fil" ? name.replace(/^District /, "Distrito ") : name}
      </button>
    ));
  return (
    <Phone language={language} title={title} back={city || region ? back : undefined}>
      {!city && !region && (
        <label className={s.search}>
          <Icon name="search" size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            aria-label={t("Search cities and towns", "Maghanap ng lungsod o bayan")}
            placeholder={t("Search city or town", "Hanapin ang lungsod o bayan")}
          />
        </label>
      )}
      {city && selected && !picking ? (
        <>
          <div className={s.area}>
            <Icon name="pin" />
            <strong>{placeName(selected, language === "fil")}</strong>
            <span>{[city.province, regionName(city.region)].filter(Boolean).join(", ")}</span>
          </div>
          <p>
            {t(
              "Use this location to see emergency services in the demo?",
              "Gamitin ang lugar na ito para makita ang mga serbisyo sa demo?",
            )}
          </p>
          <button type="button" className={s.primary} onClick={() => confirm(selected)}>
            {t("Use this location", "Gamitin ang lugar na ito")}
          </button>
        </>
      ) : (
        <>
          <p className={s.label}>
            {city?.locality ||
              province ||
              regionName(region) ||
              (term ? t("Search results", "Mga resulta") : t("Regions", "Mga rehiyon"))}
          </p>
          <div className={s.rows}>
            {city
              ? rows(city.districts, setDistrict)
              : !term && !region
                ? rows(unique(areas.map((a) => a.region)), (name) => {
                    search("");
                    setRegion(name);
                  })
                : needsProvince
                  ? rows(provinces, setProvince)
                  : cities.map((a) => (
                      <button
                        type="button"
                        key={a.region + a.province + a.locality}
                        onClick={() => {
                          remember(query);
                          setCity(a);
                        }}
                      >
                        {a.locality}
                        {term && <small>{a.province || regionName(a.region)}</small>}
                      </button>
                    ))}
            {term && !city && !cities.length && (
              <p role="status">
                {t(
                  "No match. Try another city or town.",
                  "Walang tugma. Subukan ang ibang lungsod o bayan.",
                )}
              </p>
            )}
          </div>
        </>
      )}
    </Phone>
  );
}

function Contacts({
  language,
  selection,
  service,
  road,
}: {
  language: Language;
  selection: Selection;
  service: string;
  road: string;
}) {
  const t = translator(language);
  const [names, setNames] = useState<string[] | null>();
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ ...selection, service, road });
    fetch("/api/tour-contacts?" + params, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then(setNames)
      .catch(() => {
        if (!controller.signal.aborted) setNames(null);
      });
    return () => controller.abort();
  }, [selection, service, road]);
  return (
    <>
      <p role="status">
        {names === undefined
          ? t("Loading…", "Sandali…")
          : names === null
            ? t("Preview unavailable.", "Hindi mabuksan ang demo.")
            : names.length
              ? t(
                  "Directory examples only. Calling is disabled.",
                  "Mga halimbawa sa directory. Hindi makakatawag dito.",
                )
              : t(
                  "No matching example. Check the full directory for other options.",
                  "Walang katugmang halimbawa. Tingnan ang buong directory para sa iba pang opsyon.",
                )}
      </p>
      {names?.map((n) => (
        <div className={s.contact} key={n}>
          <Icon name="phone" size={17} />
          {n}
        </div>
      ))}
      <a className={s.link} href={sitePath(language, "/hotline-sources")}>
        {t("Open hotline directory", "Buksan ang directory")} →
      </a>
    </>
  );
}

export function Assistance({
  language,
  selection,
  manual,
  sample,
}: Props & { selection: Selection; sample: boolean }) {
  const t = translator(language);
  const [service, setService] = useState("");
  const [road, setRoad] = useState("");
  const [detail, setDetail] = useState("");
  const [results, show] = useState(false);
  const services = [
    ["Fire", t("Fire", "Sunog"), "🔥"],
    ["Rescue", "Rescue", "🌊"],
    ["Roadside", t("Roadside", "Sa kalsada"), "🚗"],
    ["Crime", t("Crime", "Krimen"), "🛡️"],
    ["Medical Emergency", t("Medical", "Medikal"), "🏥"],
    ["Power & Utilities", t("Power & utilities", "Kuryente at tubig"), "⚡"],
  ];
  const rescue = service === "Rescue";
  const roadside = service === "Roadside";
  const where = roadside && !road;
  const more = (rescue || roadside) && !detail;
  const express = ["NCR", "Ilocos Region", "Central Luzon", "CALABARZON"].includes(
    regionName(selection.region),
  );
  const choices = rescue
    ? [
        t("Flood", "Baha"),
        t("Typhoon or storm", "Bagyo"),
        t("Earthquake", "Lindol"),
        t("Landslide", "Pagguho ng lupa"),
        t("Not sure", "Hindi sigurado"),
      ]
    : where
      ? [
          t("Public road or highway", "Pampublikong daan o highway"),
          ...(express ? [t("Toll expressway", "Expressway na may toll")] : []),
        ]
      : [t("Vehicle breakdown", "Sira ang sasakyan"), t("Accident", "Aksidente"), t("Other", "Iba pa")];
  const title = !service
    ? t("Select emergency type", "Pumili ng uri ng emergency")
    : where
      ? t("Where is the vehicle?", "Nasaan ang sasakyan?")
      : more
        ? t("What happened?", "Ano ang nangyari?")
        : results
          ? t("Hotline preview", "Mga halimbawa ng hotline")
          : t("First steps", "Mga unang hakbang");
  function back() {
    if (results) show(false);
    else if (detail) setDetail("");
    else if (road) setRoad("");
    else setService("");
  }
  return (
    <Phone title={title} language={language} back={service ? back : undefined}>
      <div className={s.location}>
        <small>
          {sample
            ? t("Example location", "Halimbawang lugar")
            : t("Current location", "Kasalukuyang lokasyon")}
        </small>
        <strong>{placeName(selection, language === "fil")}</strong>
        <span>{[selection.province, regionName(selection.region)].filter(Boolean).join(", ")}</span>
        <button type="button" onClick={manual}>
          {t("Change", "Palitan")}
        </button>
      </div>
      {!service ? (
        <div className={s.grid}>
          {services.map(([id, label, emoji]) => (
            <button type="button" key={id} onClick={() => setService(id)}>
              <span aria-hidden="true">{emoji}</span>
              {label}
            </button>
          ))}
        </div>
      ) : more ? (
        <div className={s.rows}>
          {choices.map((name, i) => (
            <button
              type="button"
              key={name}
              onClick={() => (where ? setRoad(i ? "expressway" : "city") : setDetail(name))}
            >
              {name}
            </button>
          ))}
        </div>
      ) : (
        <>
          <h4>
            {[
              services.find(([id]) => id === service)?.[1],
              road &&
                (road === "expressway"
                  ? t("Toll expressway", "Expressway na may toll")
                  : t("Public road", "Pampublikong daan")),
              detail,
            ]
              .filter(Boolean)
              .join(" · ")}
          </h4>
          {results ? (
            <>
              <Contacts language={language} selection={selection} service={service} road={road} />
              <button
                type="button"
                className={s.primary}
                onClick={() => {
                  setService("");
                  setRoad("");
                  setDetail("");
                  show(false);
                }}
              >
                {t("Try another service", "Pumili ng ibang serbisyo")}
              </button>
            </>
          ) : (
            <>
              <p>
                {t(
                  "In the app, read the first steps for this emergency. This demo skips the safety instructions and shows how to find contacts.",
                  "Sa app, basahin ang mga unang hakbang para sa emergency na ito. Sa demo, ipapakita kung paano hanapin ang mga contact.",
                )}
              </p>
              <p>
                {t(
                  "Check the area and service before calling. This preview cannot dial.",
                  "Suriin ang lugar at serbisyo bago tumawag. Hindi makakatawag sa demo.",
                )}
              </p>
              <button type="button" className={s.primary} onClick={() => show(true)}>
                {t("Continue to hotlines", "Magpatuloy sa mga hotline")}
              </button>
            </>
          )}
        </>
      )}
    </Phone>
  );
}
