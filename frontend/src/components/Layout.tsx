import {
  BarChart3,
  Database,
  Info,
  LayoutDashboard,
  Map,
  Menu,
  MousePointerClick,
  Route,
  Table2,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { api } from "../lib/api";
import { PAGE_TITLES } from "../lib/format";
import type { MetaResponse } from "../lib/types";
import { Brand } from "./Brand";
import { TextSizeControl, ThemeToggle } from "./preferences";
import { cx } from "./ui";

const navigation = [
  {
    label: "Workspace",
    items: [
      { to: "/overview", label: "Overview", icon: LayoutDashboard },
      { to: "/map", label: "Map", icon: Map },
      { to: "/disruptions", label: "Disruptions", icon: Table2 },
      { to: "/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Tools",
    items: [
      { to: "/route-check", label: "Route check", icon: Route },
      { to: "/data-sources", label: "Data pipeline", icon: Database },
    ],
  },
  {
    label: "Project",
    items: [
      { to: "/platform-analytics", label: "Platform usage", icon: MousePointerClick },
      { to: "/about", label: "About", icon: Info },
    ],
  },
];

function SidebarContent({
  meta,
  onNavigate,
}: {
  meta: MetaResponse | null;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-4">
        <Brand />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary">
        {navigation.map((group) => (
          <div key={group.label} className="mb-5 last:mb-0">
            <p className="mb-1.5 px-2.5 text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-subtle">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cx(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.875rem] transition-colors",
                        isActive
                          ? "bg-accent-soft font-medium text-accent"
                          : "text-ink-soft hover:bg-surface-muted hover:text-ink",
                      )
                    }
                  >
                    <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[0.8125rem] font-medium text-ink-soft">
            <span
              className={cx(
                "h-1.5 w-1.5 rounded-full",
                meta ? (meta.dataset.demo > 0 ? "bg-warning" : "bg-success") : "bg-subtle",
              )}
            />
            {meta ? `${meta.dataset.total.toLocaleString("en-IN")} records` : "API unavailable"}
          </span>
          <Link
            to="/data-sources"
            onClick={onNavigate}
            className="text-[0.8125rem] font-medium text-accent hover:text-accent-dark"
          >
            Pipeline
          </Link>
        </div>
        <p className="mt-1 text-[0.8125rem] leading-5 text-muted">
          {meta
            ? `${meta.dataset.live.toLocaleString("en-IN")} live · ${meta.dataset.demo.toLocaleString(
                "en-IN",
              )} demo`
            : "Waiting for the API"}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
          <Link
            to="/"
            onClick={onNavigate}
            className="inline-flex items-center gap-1 text-[0.8125rem] font-medium text-ink-soft hover:text-ink"
          >
            Home <ArrowUpRight className="h-3 w-3" />
          </Link>
          <span className="text-[0.8125rem] text-subtle">Mumbai</span>
        </div>
      </div>
    </div>
  );
}

export function Layout() {
  const [meta, setMeta] = useState<MetaResponse | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    api
      .getMeta()
      .then((data) => {
        if (active) setMeta(data);
      })
      .catch(() => {
        if (active) setMeta(null);
      });
    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const pageTitle = PAGE_TITLES[location.pathname] ?? "Page not found";

  useEffect(() => {
    document.title = `${pageTitle} · UrbanFlow`;
  }, [pageTitle]);

  return (
    <div className="min-h-screen bg-canvas">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[1100] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-[0.875rem] focus:text-ink focus:shadow-panel"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-line bg-surface lg:flex lg:flex-col">
        <SidebarContent meta={meta} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/30 animate-fade-in"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-[280px] border-r border-line bg-surface shadow-panel animate-slide-in">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-muted hover:bg-surface-muted"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent meta={meta} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-muted hover:bg-surface-muted hover:text-ink lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden min-w-0 items-center gap-2 text-[0.8125rem] sm:flex">
              <Link to="/" className="text-muted transition-colors hover:text-ink">
                Home
              </Link>
              <span className="text-line">/</span>
              <span className="truncate font-medium text-ink">{pageTitle}</span>
            </div>
            <Link to="/overview" className="text-[0.9375rem] font-semibold text-ink sm:hidden">
              UrbanFlow
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {meta ? (
              <span className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[0.8125rem] font-medium text-ink-soft md:inline-flex">
                <span
                  className={cx(
                    "h-1.5 w-1.5 rounded-full",
                    meta.dataset.demo > 0 ? "bg-warning" : "bg-success",
                  )}
                />
                {meta.dataset.demo > 0 ? "Demo + live data" : "Live data"}
              </span>
            ) : null}
            <TextSizeControl className="inline-flex" />
            <ThemeToggle />
          </div>
        </header>

        <main id="main-content" key={location.pathname} className="flex-1 animate-page-in">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-line bg-surface">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-2 px-4 py-4 text-[0.8125rem] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>UrbanFlow · Mumbai road intelligence</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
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
                © OpenStreetMap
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
    </div>
  );
}
