import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  Modal,
  PageHeader,
  SectionTitle,
  Skeleton,
  StatCard,
  TableSkeleton,
  inputClass,
} from "../components/ui";
import { api, ApiError } from "../lib/api";
import { trackEvent } from "../lib/analytics";
import { formatDateTime, formatNumber, relativeTime } from "../lib/format";
import type { CollectionLog, SourceRow } from "../lib/types";
import { useApiResource } from "../lib/useApi";

function StatusPill({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const classes =
    normalized === "operational" || normalized === "success"
      ? "border-success-line bg-success-soft text-success"
      : normalized === "partial" || normalized === "running"
        ? "border-warning-line bg-warning-soft text-warning"
        : normalized === "failed"
          ? "border-danger-line bg-danger-soft text-danger"
          : "border-line bg-surface-muted text-ink-soft";
  return (
    <Badge className={classes}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span className="capitalize">{status}</span>
    </Badge>
  );
}

function SourceRowView({ source }: { source: SourceRow }) {
  return (
    <tr className="align-top">
      <td className="max-w-[360px] px-4 py-3.5">
        <div className="flex items-center gap-1.5">
          <p className="text-[0.875rem] font-medium text-ink">{source.name}</p>
          {source.base_url && (
            <a
              href={source.base_url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${source.name} source`}
              className="text-subtle transition-colors hover:text-accent"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <p className="mt-0.5 text-[0.8125rem] text-muted">{source.source_type}</p>
      </td>
      <td className="px-4 py-3.5">
        <StatusPill status={source.status} />
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[0.8125rem] tabular-nums text-ink-soft">
        {source.weather_count > 0
          ? `${formatNumber(source.weather_count)} weather rows`
          : `${formatNumber(source.record_count)} records`}
      </td>
      <td className="whitespace-nowrap px-4 py-3.5 text-[0.8125rem] text-ink-soft">
        {source.last_success_at ? (
          <>
            {formatDateTime(source.last_success_at)}
            <span className="mt-0.5 block text-[0.8125rem] text-subtle">
              {relativeTime(source.last_success_at)}
            </span>
          </>
        ) : (
          <span className="text-muted">Not run yet</span>
        )}
      </td>
    </tr>
  );
}

function LogRow({ log }: { log: CollectionLog }) {
  const dot =
    log.status === "success"
      ? "bg-success"
      : log.status === "failed"
        ? "bg-danger"
        : "bg-warning";
  return (
    <li className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-start gap-2.5">
        <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
        <div className="min-w-0">
          <p className="truncate text-[0.875rem] font-medium text-ink">
            {log.source_name ?? "Pipeline"}
          </p>
          <p className="mt-0.5 text-[0.8125rem] text-muted">
            {log.pipeline} · {log.triggered_by} · {relativeTime(log.started_at)}
          </p>
          {log.status !== "success" && log.message && (
            <p className="mt-1 line-clamp-1 text-[0.8125rem] text-ink-soft" title={log.message}>
              {log.message}
            </p>
          )}
        </div>
      </div>
      <p className="shrink-0 text-[0.8125rem] tabular-nums text-muted sm:text-right">
        {log.records_inserted} new · {log.duplicates} duplicates · {log.rejected} rejected
      </p>
    </li>
  );
}

export default function DataSourcesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [token, setToken] = useState("");
  const [running, setRunning] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null);
  const [polling, setPolling] = useState(false);

  const sources = useApiResource(() => api.getSources(), []);
  const logs = useApiResource(() => api.getPipelineLogs(25), []);
  const reloadSources = sources.reload;
  const reloadLogs = logs.reload;

  useEffect(() => {
    if (!polling) return;
    const interval = window.setInterval(() => {
      reloadSources();
      reloadLogs();
    }, 3000);
    const stop = window.setTimeout(() => {
      setPolling(false);
      setRefreshNotice("Collection finished. Refresh to see the latest run.");
      reloadSources();
      reloadLogs();
    }, 180000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(stop);
    };
  }, [polling, reloadSources, reloadLogs]);

  const openModal = () => {
    setRefreshError(null);
    setModalOpen(true);
    trackEvent("feature_use", { metadata: { feature: "manual_pipeline_refresh" } });
  };

  const runCollection = async (event: FormEvent) => {
    event.preventDefault();
    if (!token.trim()) {
      setRefreshError("Enter the admin token configured on the backend.");
      return;
    }
    setRunning(true);
    setRefreshError(null);
    try {
      const response = await api.runPipeline(token.trim());
      setModalOpen(false);
      setToken("");
      setRefreshNotice(response.message);
      setPolling(true);
      reloadLogs();
      reloadSources();
    } catch (error) {
      setRefreshError(
        error instanceof ApiError ? error.message : "Could not start the data collection.",
      );
    } finally {
      setRunning(false);
    }
  };

  const summary = sources.data?.summary;
  const sourceRows = sources.data?.sources ?? [];
  const logRows = logs.data?.items ?? [];
  const liveSources = sourceRows.filter((source) => source.source_type !== "Sample dataset");
  const operationalLive = liveSources.filter(
    (source) => source.status === "operational",
  ).length;

  return (
    <>
      <PageHeader
        title="Data pipeline"
        description="Where records come from, what was collected, and what was rejected."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                reloadLogs();
                reloadSources();
              }}
            >
              Refresh
            </Button>
            <Button size="sm" onClick={openModal}>
              Run collection
            </Button>
          </>
        }
      />

      {refreshNotice && (
        <div className="mb-4 flex flex-col gap-2 rounded-xl border border-info-line bg-info-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.8125rem] leading-5 text-ink-soft">{refreshNotice}</p>
          <span className="flex items-center gap-2 text-[0.8125rem] font-medium text-info">
            {polling && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />}
            {polling ? "Refreshing every 3s" : "Log refreshed"}
          </span>
        </div>
      )}

      {sources.loading && !sources.data && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="px-4 py-4">
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="mt-3 h-7 w-16" />
              <Skeleton className="mt-2 h-2.5 w-28" />
            </Card>
          ))}
        </div>
      )}

      {sources.error && !sources.data && (
        <ErrorState
          title="Pipeline data unavailable"
          message={sources.error}
          onRetry={sources.reload}
        />
      )}

      {summary && (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              label="Records"
              value={formatNumber(summary.total_records)}
              meta="Incidents currently stored"
            />
            <StatCard
              label="Live"
              value={formatNumber(summary.live_records)}
              meta="Collected from public sources"
            />
            <StatCard
              label="Demo"
              value={formatNumber(summary.demo_records)}
              meta="Labelled sample records"
            />
            <StatCard
              label="Sources online"
              value={`${operationalLive} / ${liveSources.length}`}
              meta="Latest collection attempt"
            />
          </div>

          <Card className="mt-4 px-4 py-5 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[0.9375rem] font-semibold text-ink">How a record moves</h2>
                <p className="mt-1 text-[0.8125rem] text-muted">
                  One Python pipeline, invoked from the CLI or the refresh button.
                </p>
              </div>
              <span className="hidden text-[0.8125rem] text-muted sm:block">
                {summary.last_run_at
                  ? `Last run ${relativeTime(summary.last_run_at)}`
                  : "Not run yet"}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["01", "Collect", "Requests, BeautifulSoup and public APIs."],
                ["02", "Validate", "Required fields, source URLs and coordinates."],
                ["03", "Interpret", "Clean text, classify and extract a locality."],
                ["04", "Store", "De-duplicate, load and write a run log."],
              ].map(([number, title, detail], index) => (
                <div key={title} className="relative border-t border-line pt-3">
                  <p className="font-mono text-[0.8125rem] text-accent">{number}</p>
                  <p className="mt-1 text-[0.875rem] font-medium text-ink">{title}</p>
                  <p className="mt-1 text-[0.8125rem] leading-5 text-muted">{detail}</p>
                  {index < 3 && (
                    <ArrowRight
                      className="absolute -right-2.5 top-3 hidden h-3.5 w-3.5 text-line lg:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </Card>

          {sources.error && (
            <div className="mt-4 rounded-xl border border-danger-line bg-danger-soft/30 px-4 py-2.5 text-[0.8125rem] text-danger">
              Refresh failed. Showing the last loaded data.
            </div>
          )}

          <Card className="mt-4 overflow-hidden">
            <SectionTitle
              title="Sources"
              description="The latest attempt for each collector."
              action={
                <span className="text-[0.8125rem] text-muted">
                  {sourceRows.length} registered
                </span>
              }
            />
            {sourceRows.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="No sources registered"
                  description="Run the backend initialisation to register the configured sources."
                  compact
                />
              </div>
            ) : (
              <div className="overflow-x-auto border-t border-line">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-line bg-surface-muted text-[0.8125rem] text-muted">
                      <th className="px-4 py-2.5 font-medium">Source</th>
                      <th className="px-4 py-2.5 font-medium">Status</th>
                      <th className="px-4 py-2.5 font-medium">Records</th>
                      <th className="px-4 py-2.5 font-medium">Last success</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {sourceRows.map((source) => (
                      <SourceRowView key={source.id} source={source} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card className="mt-4 overflow-hidden">
            <SectionTitle
              title="Recent runs"
              description="The latest 10 collection attempts."
              action={
                logs.loading ? (
                  <span className="text-[0.8125rem] text-muted">Loading</span>
                ) : (
                  <span className="text-[0.8125rem] text-muted">{logRows.length} shown</span>
                )
              }
            />
            {logs.loading && !logs.data ? (
              <TableSkeleton rows={5} />
            ) : logs.error && !logs.data ? (
              <div className="p-4">
                <ErrorState title="Run log unavailable" message={logs.error} onRetry={logs.reload} />
              </div>
            ) : logRows.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="No collection runs yet"
                  description="Run a collection and each attempt will appear here."
                  compact
                />
              </div>
            ) : (
              <ul className="divide-y divide-line border-t border-line">
                {logRows.slice(0, 10).map((log) => (
                  <LogRow key={log.id} log={log} />
                ))}
              </ul>
            )}
          </Card>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          if (!running) setModalOpen(false);
        }}
        title="Run data collection"
        description="Fetches all public sources in the background. This can take up to two minutes."
      >
        <form onSubmit={runCollection}>
          <Field
            label="Admin token"
            htmlFor="admin-token"
            hint="Sent only with this request. It is not stored in the browser."
          >
            <input
              id="admin-token"
              type="password"
              autoComplete="off"
              className={inputClass}
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Enter admin token"
            />
          </Field>
          {refreshError && (
            <p className="mt-2 text-[0.8125rem] leading-5 text-danger">{refreshError}</p>
          )}
          <div className="mt-4 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setModalOpen(false)}
              disabled={running}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={running}>
              Run
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
