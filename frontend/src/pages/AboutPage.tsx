import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/ui";

const SOURCES = [
  {
    name: "OpenStreetMap",
    detail: "Roadworks and construction segments through the Overpass API.",
    status: "Live",
  },
  {
    name: "Open-Meteo",
    detail: "Daily Mumbai weather and a short forecast. No key required.",
    status: "Live",
  },
  {
    name: "Mumbai Traffic Police",
    detail: "Public traffic notices. The source is often unavailable.",
    status: "Intermittent",
  },
  {
    name: "UrbanFlow sample",
    detail: "Deterministic records used for evaluation and labelled demo.",
    status: "Demo",
  },
];

const STACK = [
  ["Frontend", "React, TypeScript, Vite, Tailwind CSS, Recharts, Leaflet"],
  ["Backend", "Python, FastAPI, SQLAlchemy, Pydantic"],
  ["Data", "Pandas, Requests, BeautifulSoup, scikit-learn, NLTK"],
  ["Database", "SQLite locally, PostgreSQL in production"],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About UrbanFlow"
        description="A small, traceable view of Mumbai's road disruptions, built from public data."
      />

      <section className="grid gap-8 border-t border-line pt-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="max-w-2xl text-pretty text-[1.125rem] leading-8 text-ink">
            Traffic information is spread across notices, maps and weather feeds. UrbanFlow puts
            those records in one place, keeps the source attached, and makes the gaps visible.
          </p>
          <p className="mt-4 max-w-2xl text-[0.9375rem] leading-7 text-muted">
            It is an academic data engineering project, not an official traffic service. Every
            number on screen comes from a collected record, including clearly labelled sample data
            for offline evaluation.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface-muted p-5 lg:col-span-5">
          <p className="text-[0.8125rem] font-medium text-muted">What it does not claim</p>
          <p className="mt-2 text-[0.875rem] leading-6 text-ink-soft">
            It does not receive live traffic speeds, guarantee the fastest route, or confirm that an
            unrecorded road is clear. Always follow official diversions and on-ground signage.
          </p>
        </div>
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <p className="text-[0.8125rem] font-medium text-muted">How it works</p>
        <div className="mt-5 grid gap-8 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[0.8125rem] text-accent">01</p>
            <h2 className="mt-2 text-[0.9375rem] font-semibold text-ink">Collect</h2>
            <p className="mt-1.5 text-[0.875rem] leading-6 text-muted">
              Public sources are fetched on demand and each attempt is logged.
            </p>
          </div>
          <div>
            <p className="font-mono text-[0.8125rem] text-accent">02</p>
            <h2 className="mt-2 text-[0.9375rem] font-semibold text-ink">Interpret</h2>
            <p className="mt-1.5 text-[0.875rem] leading-6 text-muted">
              Text is cleaned, classified, matched to a Mumbai locality and de-duplicated.
            </p>
          </div>
          <div>
            <p className="font-mono text-[0.8125rem] text-accent">03</p>
            <h2 className="mt-2 text-[0.9375rem] font-semibold text-ink">Check</h2>
            <p className="mt-1.5 text-[0.875rem] leading-6 text-muted">
              A route is compared with reported disruptions, and the source stays one click away.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.8125rem] font-medium text-muted">Sources</p>
            <h2 className="mt-1 text-[1.25rem] font-semibold tracking-[-0.02em] text-ink">
              What UrbanFlow reads
            </h2>
          </div>
          <Link
            to="/data-sources"
            className="text-[0.875rem] font-medium text-accent hover:underline"
          >
            Open the pipeline
          </Link>
        </div>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {SOURCES.map((source) => (
            <div
              key={source.name}
              className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <div>
                <p className="text-[0.9375rem] font-medium text-ink">{source.name}</p>
                <p className="mt-0.5 text-[0.8125rem] leading-5 text-muted">{source.detail}</p>
              </div>
              <span
                className={
                  source.status === "Live"
                    ? "shrink-0 text-[0.8125rem] font-medium text-success"
                    : source.status === "Intermittent"
                      ? "shrink-0 text-[0.8125rem] font-medium text-warning"
                      : "shrink-0 text-[0.8125rem] font-medium text-muted"
                }
              >
                {source.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-8 border-t border-line pt-6 lg:grid-cols-2">
        <div>
          <p className="text-[0.8125rem] font-medium text-muted">Built with</p>
          <dl className="mt-4 space-y-3">
            {STACK.map(([group, detail]) => (
              <div key={group} className="border-b border-line pb-3 last:border-0">
                <dt className="text-[0.8125rem] font-medium text-muted">{group}</dt>
                <dd className="mt-0.5 text-[0.875rem] leading-6 text-ink-soft">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <p className="text-[0.8125rem] font-medium text-muted">Limits</p>
          <ul className="mt-4 space-y-3">
            {[
              "No live traffic-speed provider. Route durations are network estimates.",
              "Locations are often locality centroids, not exact incident positions.",
              "OpenStreetMap records have an unconfirmed status and no start date.",
            ].map((item) => (
              <li
                key={item}
                className="flex gap-2.5 text-[0.875rem] leading-6 text-ink-soft before:mt-2.5 before:h-1 before:w-1 before:shrink-0 before:rounded-full before:bg-subtle"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <p className="text-[0.8125rem] font-medium text-muted">Attribution</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem]">
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            © OpenStreetMap contributors <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            Open-Meteo <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://about.mappls.com/api/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            Mappls routing <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://project-osrm.org/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-accent hover:underline"
          >
            OSRM fallback <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </section>
    </>
  );
}
