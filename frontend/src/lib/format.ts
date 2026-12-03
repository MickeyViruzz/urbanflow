import type { Category, IncidentStatus, Severity } from "./types";

const TIME_ZONE = "Asia/Kolkata";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: TIME_ZONE,
});

const shortDateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  timeZone: TIME_ZONE,
});

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

export function formatShortDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return shortDateFormatter.format(date);
}

export function formatDayLabel(value: string): string {
  const date = new Date(`${value}T12:00:00+05:30`);
  if (Number.isNaN(date.getTime())) return value;
  return shortDateFormatter.format(date);
}

export function relativeTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const thresholds: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ];
  for (const [unit, seconds] of thresholds) {
    if (Math.abs(diffSeconds) >= seconds) {
      return formatter.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "just now";
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} h ${remainder} min` : `${hours} h`;
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Accident: "#D92D20",
  "Road Closure": "#DC6803",
  Construction: "#8B5CF6",
  "Traffic Diversion": "#2E90FA",
  "Public Event": "#12B76A",
  "Parking Restriction": "#667085",
  Other: "#98A2B3",
};

export const STATUS_COLORS: Record<IncidentStatus, string> = {
  active: "#D92D20",
  upcoming: "#DC6803",
  resolved: "#12B76A",
  unknown: "#667085",
};

export const STATUS_LABELS: Record<IncidentStatus, string> = {
  active: "Active",
  upcoming: "Upcoming",
  resolved: "Resolved",
  unknown: "Unknown",
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  low: "Low impact",
  medium: "Moderate impact",
  high: "High impact",
};

export const STATUS_BADGE_CLASSES: Record<IncidentStatus, string> = {
  active: "bg-danger-soft text-danger border-danger-line",
  upcoming: "bg-warning-soft text-warning border-warning-line",
  resolved: "bg-success-soft text-success border-success-line",
  unknown: "bg-surface-muted text-ink-soft border-line",
};

export const CATEGORY_BADGE_CLASSES: Record<Category, string> = {
  Accident: "bg-danger-soft text-danger border-danger-line",
  "Road Closure": "bg-warning-soft text-warning border-warning-line",
  Construction:
    "bg-[#F4F3FF] text-[#6941C6] border-[#D9D6FE] dark:bg-[#2A2140] dark:text-[#BDB4FE] dark:border-[#43356B]",
  "Traffic Diversion": "bg-info-soft text-info border-info-line",
  "Public Event":
    "bg-[#F0FDF9] text-[#107569] border-[#99F6E0] dark:bg-[#0F2E2A] dark:text-[#5EEAD4] dark:border-[#1D4E47]",
  "Parking Restriction": "bg-surface-muted text-ink-soft border-line",
  Other: "bg-surface-muted text-ink-soft border-line",
};

export const PAGE_TITLES: Record<string, string> = {
  "/": "Home",
  "/overview": "Overview",
  "/map": "Map",
  "/disruptions": "Disruptions",
  "/analytics": "Analytics",
  "/platform-analytics": "Platform usage",
  "/route-check": "Route check",
  "/data-sources": "Data pipeline",
  "/about": "About",
};
