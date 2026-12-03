import { ArrowRight, ArrowUpRight, Map, Route, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Brand } from "../components/Brand";
import { TextSizeControl, ThemeToggle } from "../components/preferences";
import { ButtonLink, Skeleton, StatusBadge } from "../components/ui";
import { api } from "../lib/api";
import { formatNumber, relativeTime } from "../lib/format";
import { useApiResource } from "../lib/useApi";

const NAV = [
  { href: "/overview", label: "Overview" },
  { href: "/map", label: "Map" },
  { href: "/route-check", label: "Route check" },
  { href: "/about", label: "About" },
];

function HeroPanel() {
  const dashboard = useApiResource(() => api.getDashboard(30), []);
  const data = dashboard.data;

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-success animate-pulse-soft" />
          <p className="text-[0.8125rem] font-medium text-ink">Live briefing</p>
        </div>
        <p className="text-[0.8125rem] text-muted">
          {data ? `Updated ${relativeTime(data.generated_at)}` : "Connecting"}
        </p>
      </div>

      {dashboard.loading && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="h-2.5 w-16" />
                <Skeleton className="mt-2 h-7 w-12" />
              </div>
            ))}
          </div>
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {!dashboard.loading && dashboard.error && (
        <div className="mt-5 rounded-xl border border-warning-line bg-warning-soft/40 p-4">
          <p className="text-[0.875rem] font-medium text-ink">Live data is unavailable.</p>
          <p className="mt-1 text-[0.8125rem] leading-5 text-ink-soft">
            Start the API with <code className="font-mono text-[0.8125rem]">make dev</code> and
            refresh this page. The dashboard still works once the API is running.
          </p>
        </div>
      )}

      {!dashboard.loading && data && (
        <>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div>
              <p className="text-[0.8125rem] text-muted">Active</p>
              <p className="mt-1 text-[1.75rem] font-semibold leading-8 tracking-[-0.03em] text-ink tabular-nums">
                {formatNumber(data.stats.active_disruptions)}
              </p>
            </div>
            <div>
              <p className="text-[0.8125rem] text-muted">Closures</p>
              <p className="mt-1 text-[1.75rem] font-semibold leading-8 tracking-[-0.03em] text-ink tabular-nums">
                {formatNumber(data.stats.road_closures)}
              </p>
            </div>
            <div>
              <p className="text-[0.8125rem] text-muted">Roadworks</p>
              <p className="mt-1 text-[1.75rem] font-semibold leading-8 tracking-[-0.03em] text-ink tabular-nums">
                {formatNumber(data.stats.construction_notices)}
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-3">
            <p className="mb-2 text-[0.8125rem] font-medium text-muted">Recently updated</p>
            <ul className="space-y-2.5">
              {data.recent_updates.slice(0, 3).map((incident) => (
                <li key={incident.id} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[0.8125rem] font-medium text-ink">
                      {incident.title}
                    </p>
                    <p className="mt-0.5 truncate text-[0.8125rem] text-muted">
                      {incident.location_name ?? "Mumbai"} · {incident.category}
                    </p>
                  </div>
                  <StatusBadge status={incident.status} />
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
            <p className="text-[0.8125rem] text-muted">
              {formatNumber(data.dataset.total)} records · {formatNumber(data.dataset.demo)} demo
            </p>
            <Link
              to="/overview"
              className="inline-flex items-center gap-1 text-[0.8125rem] font-medium text-accent hover:underline"
            >
              Open overview <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Collect",
      body: "Pull public notices, OpenStreetMap roadworks and Open-Meteo weather.",
    },
    {
      number: "02",
      title: "Understand",
      body: "Clean the text, extract Mumbai locations and de-duplicate every record.",
    },
    {
      number: "03",
      title: "Check",
      body: "Match reported disruptions to a route and see the source behind each one.",
    },
  ];
  return (
    <section className="border-t border-line py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-[0.8125rem] font-medium text-muted">How it works</p>
        <h2 className="mt-2 max-w-xl text-balance font-display text-[2rem] leading-[1.1] tracking-[-0.02em] text-ink sm:text-[2.5rem]">
          A short pipeline from public data to a clear answer.
        </h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="border-t border-ink/15 pt-4">
              <p className="font-mono text-[0.8125rem] text-accent">{step.number}</p>
              <h3 className="mt-2 text-[1.0625rem] font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 max-w-xs text-[0.875rem] leading-6 text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkspaceLinks() {
  const links = [
    {
      to: "/overview",
      label: "Overview",
      description: "The city at a glance: active disruptions, closures and weather.",
      icon: ArrowRight,
    },
    {
      to: "/map",
      label: "Traffic map",
      description: "Explore every recorded incident by location, category and status.",
      icon: Map,
    },
    {
      to: "/route-check",
      label: "Route check",
      description: "Compare a Mumbai route with the disruptions already reported.",
      icon: Route,
    },
  ];
  return (
    <section className="border-t border-line py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-[0.8125rem] font-medium text-muted">Open a workspace</p>
        <h2 className="mt-2 max-w-xl text-balance font-display text-[2rem] leading-[1.1] tracking-[-0.02em] text-ink sm:text-[2.5rem]">
          Start with the question you have.
        </h2>
        <div className="mt-8 border-t border-line">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="group flex items-center justify-between gap-6 border-b border-line py-5 transition-colors hover:bg-surface-muted sm:px-3"
            >
              <div className="flex min-w-0 items-start gap-4">
                <link.icon className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <div>
                  <p className="text-[1rem] font-medium text-ink">{link.label}</p>
                  <p className="mt-0.5 max-w-xl text-[0.875rem] leading-5 text-muted">
                    {link.description}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function SourceStrip() {
  const sources = [
    { name: "OpenStreetMap", detail: "Roadworks and road segments", status: "Live" },
    { name: "Open-Meteo", detail: "Mumbai weather and forecast", status: "Live" },
    { name: "Mumbai Traffic Police", detail: "Public traffic notices", status: "Intermittent" },
    { name: "UrbanFlow sample", detail: "Labelled evaluation data", status: "Demo" },
  ];
  return (
    <section className="border-t border-line py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.8125rem] font-medium text-muted">Sources</p>
            <h2 className="mt-2 font-display text-[2rem] leading-[1.1] tracking-[-0.02em] text-ink sm:text-[2.5rem]">
              Every record keeps its source.
            </h2>
          </div>
          <Link
            to="/data-sources"
            className="inline-flex items-center gap-1 text-[0.875rem] font-medium text-accent hover:underline"
          >
            Inspect the pipeline <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {sources.map((source) => (
            <div key={source.name} className="border-t border-line pt-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[0.875rem] font-medium text-ink">{source.name}</p>
                <span
                  className={
                    source.status === "Live"
                      ? "text-[0.8125rem] font-medium text-success"
                      : source.status === "Intermittent"
                        ? "text-[0.8125rem] font-medium text-warning"
                        : "text-[0.8125rem] font-medium text-muted"
                  }
                >
                  {source.status}
                </span>
              </div>
              <p className="mt-1 text-[0.8125rem] leading-5 text-muted">{source.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
          <Brand to="/" />
          <nav className="hidden items-center gap-6 md:flex" aria-label="Landing">
            {NAV.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="text-[0.875rem] text-muted transition-colors hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <TextSizeControl className="hidden sm:inline-flex" />
            <ThemeToggle />
            <ButtonLink to="/overview" size="sm" className="hidden sm:inline-flex">
              Open dashboard
            </ButtonLink>
            <ButtonLink to="/overview" size="sm" className="sm:hidden">
              Dashboard
            </ButtonLink>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-12 lg:gap-12 lg:pb-24">
          <div className="lg:col-span-7">
            <div
              className="flex items-center gap-2 text-[0.8125rem] font-medium text-muted animate-rise"
              style={{ animationDelay: "20ms" }}
            >
              <ShieldCheck className="h-4 w-4 text-accent" />
              Mumbai road intelligence
            </div>
            <h1
              className="mt-5 max-w-2xl text-balance font-display text-[3rem] leading-[0.98] tracking-[-0.035em] text-ink animate-rise sm:text-[4.25rem] lg:text-[4.75rem]"
              style={{ animationDelay: "80ms" }}
            >
              Know what the city is blocking.
            </h1>
            <p
              className="mt-6 max-w-xl text-pretty text-[1rem] leading-7 text-muted animate-rise sm:text-[1.0625rem]"
              style={{ animationDelay: "140ms" }}
            >
              UrbanFlow brings scattered traffic notices, roadworks and weather into one traceable
              view of Mumbai's roads. See the disruption, open the source, check the route.
            </p>
            <div
              className="mt-8 flex flex-wrap items-center gap-3 animate-rise"
              style={{ animationDelay: "200ms" }}
            >
              <ButtonLink to="/overview">
                Open the dashboard <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink to="/route-check" variant="secondary">
                Check a route
              </ButtonLink>
            </div>
            <p
              className="mt-5 text-[0.8125rem] text-muted animate-rise"
              style={{ animationDelay: "260ms" }}
            >
              No account. Runs locally. Sample data included.
            </p>
          </div>
          <div className="lg:col-span-5 lg:pt-2">
            <div className="animate-rise" style={{ animationDelay: "180ms" }}>
              <HeroPanel />
            </div>
          </div>
        </section>

        <HowItWorks />
        <WorkspaceLinks />
        <SourceStrip />

        <section className="border-t border-line py-14 sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="font-display text-[2rem] leading-tight tracking-[-0.02em] text-ink sm:text-[2.5rem]">
                Read the city before you move.
              </p>
              <p className="mt-2 max-w-lg text-[0.875rem] leading-6 text-muted">
                The dashboard opens with the latest collected records, including the labelled
                sample dataset.
              </p>
            </div>
            <ButtonLink to="/overview" className="shrink-0">
              Open UrbanFlow <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-[0.8125rem] text-muted sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <Brand to="/" subtitle="Mumbai road intelligence" />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/about" className="transition-colors hover:text-ink">
              About
            </Link>
            <Link to="/data-sources" className="transition-colors hover:text-ink">
              Data sources
            </Link>
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-ink"
            >
              OpenStreetMap
            </a>
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-ink"
            >
              Open-Meteo
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
