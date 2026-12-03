import { useState, type FormEvent } from "react";
import { ArrowLeftRight, ArrowRight, MapPin, Route as RouteIcon } from "lucide-react";
import { IncidentDrawer } from "../components/IncidentDrawer";
import { TrafficMap, type MapRoute } from "../components/TrafficMap";
import {
  Badge,
  Button,
  Card,
  CategoryBadge,
  EmptyState,
  ErrorState,
  Field,
  PageHeader,
  Spinner,
  StatusBadge,
  inputClass,
} from "../components/ui";
import { api, ApiError } from "../lib/api";
import { trackEvent } from "../lib/analytics";
import { formatDistance, formatDuration, formatNumber } from "../lib/format";
import type { RouteResponse } from "../lib/types";
import { useApiResource } from "../lib/useApi";

const QUICK_ROUTES: [string, string][] = [
  ["Bandra West", "Andheri West"],
  ["Colaba", "Powai"],
  ["Dadar", "Bandra-Kurla Complex"],
  ["Borivali", "Andheri East"],
];

function providerLabel(result: RouteResponse) {
  if (result.context.routing_provider === "mappls") return "Mappls";
  return result.context.routing_fallback ? "OSRM fallback" : "OSRM";
}

export default function RouteCheckerPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RouteResponse | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const meta = useApiResource(() => api.getMeta(), []);

  const performCheck = async (trimmedOrigin: string, trimmedDestination: string) => {
    setValidationError(null);
    setRequestError(null);
    setLoading(true);
    setResult(null);
    trackEvent("search", {
      metadata: { query: `${trimmedOrigin} to ${trimmedDestination}`, scope: "route" },
    });
    try {
      const response = await api.checkRoute(trimmedOrigin, trimmedDestination);
      setResult(response);
      trackEvent("route_check", {
        metadata: {
          origin: trimmedOrigin,
          destination: trimmedDestination,
          disruptions: response.disruptions.length,
          corridor_m: response.context.corridor_m,
        },
      });
    } catch (error) {
      setRequestError(
        error instanceof ApiError ? error.message : "The route check could not be completed.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedOrigin = origin.trim();
    const trimmedDestination = destination.trim();
    if (trimmedOrigin.length < 2 || trimmedDestination.length < 2) {
      setValidationError("Enter both a starting location and a destination.");
      return;
    }
    if (trimmedOrigin.toLowerCase() === trimmedDestination.toLowerCase()) {
      setValidationError("The starting location and destination must be different.");
      return;
    }
    void performCheck(trimmedOrigin, trimmedDestination);
  };

  const swap = () => {
    setOrigin(destination);
    setDestination(origin);
    setValidationError(null);
  };

  const useQuickRoute = (from: string, to: string) => {
    setOrigin(from);
    setDestination(to);
    setValidationError(null);
  };

  const mapRoutes: MapRoute[] = result
    ? [
        {
          coordinates: result.route.geometry,
          color: "#14B8A6",
          weight: 5,
        },
        ...(result.suggested_alternative
          ? [
              {
                coordinates: result.suggested_alternative.geometry,
                color: "#12B76A",
                weight: 4,
                dashed: true,
              },
            ]
          : []),
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Route check"
        description="See reported disruptions on a route across Mumbai."
      />

      <Card className="mb-5 px-4 py-4 sm:px-5">
        <form onSubmit={submit}>
          <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto] md:items-end">
            <Field label="From" htmlFor="route-origin">
              <input
                id="route-origin"
                className={inputClass}
                placeholder="e.g. Bandra West"
                list="route-location-options"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
                autoComplete="off"
              />
            </Field>
            <div className="hidden pb-1 md:block">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-10 w-10 px-0"
                onClick={swap}
                aria-label="Swap starting location and destination"
                title="Swap locations"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </Button>
            </div>
            <Field label="To" htmlFor="route-destination">
              <input
                id="route-destination"
                className={inputClass}
                placeholder="e.g. Andheri West"
                list="route-location-options"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                autoComplete="off"
              />
            </Field>
            <Button type="submit" loading={loading} className="h-10">
              Check route
            </Button>
          </div>
          <datalist id="route-location-options">
            {(meta.data?.suggested_locations ?? []).map((location) => (
              <option key={location} value={location} />
            ))}
          </datalist>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={swap}
              aria-label="Swap starting location and destination"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Swap
            </Button>
            <span className="text-[0.8125rem] font-medium text-muted">Try</span>
            {QUICK_ROUTES.map(([from, to]) => (
              <button
                key={`${from}-${to}`}
                type="button"
                onClick={() => useQuickRoute(from, to)}
                className="rounded-full border border-line bg-surface px-3 py-1.5 text-[0.8125rem] text-ink-soft transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent"
              >
                {from} <ArrowRight className="inline h-3 w-3" /> {to}
              </button>
            ))}
          </div>
          {validationError && (
            <p className="mt-2 text-[0.8125rem] text-danger">{validationError}</p>
          )}
        </form>
      </Card>

      {loading && (
        <Card className="flex items-center gap-3 px-5 py-6">
          <Spinner />
          <div>
            <p className="text-[0.875rem] font-medium text-ink">Checking the route</p>
            <p className="mt-0.5 text-[0.8125rem] text-muted">
              Resolving both locations, calculating the route and matching reported disruptions.
            </p>
          </div>
        </Card>
      )}

      {!loading && requestError && (
        <ErrorState
          title="Route check failed"
          message={requestError}
          onRetry={() => {
            void performCheck(origin.trim(), destination.trim());
          }}
        />
      )}

      {!loading && result && (
        <div className="space-y-4" aria-live="polite">
          <div
            className={`rounded-xl border px-4 py-3.5 sm:px-5 ${
              result.disruptions.length > 0
                ? "border-warning-line bg-warning-soft/40"
                : "border-success-line bg-success-soft/40"
            }`}
          >
            <p className="text-[0.9375rem] font-semibold text-ink">
              {result.disruptions.length > 0
                ? `${result.disruptions.length} reported disruption${
                    result.disruptions.length === 1 ? "" : "s"
                  } on this route`
                : "No reported disruption found"}
            </p>
            <p className="mt-1 text-[0.8125rem] leading-5 text-ink-soft">
              {result.disruptions.length > 0
                ? "Based on records already collected by UrbanFlow."
                : "This does not confirm the road is clear. Official advisories may be missing or delayed."}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-line bg-surface px-4 py-3.5 shadow-card">
              <p className="text-[0.8125rem] text-muted">Distance</p>
              <p className="mt-1 whitespace-nowrap text-[1.125rem] font-semibold tabular-nums text-ink sm:text-[1.375rem]">
                {formatDistance(result.route.distance_m)}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface px-4 py-3.5 shadow-card">
              <p className="text-[0.8125rem] text-muted">Est. time</p>
              <p className="mt-1 whitespace-nowrap text-[1.125rem] font-semibold tabular-nums text-ink sm:text-[1.375rem]">
                {formatDuration(result.route.duration_s)}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface px-4 py-3.5 shadow-card">
              <p className="text-[0.8125rem] text-muted">Disruptions</p>
              <p className="mt-1 whitespace-nowrap text-[1.125rem] font-semibold tabular-nums text-ink sm:text-[1.375rem]">
                {formatNumber(result.disruptions.length)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1 border-y border-line py-3 text-[0.8125rem] sm:flex-row sm:items-center sm:justify-between">
            <p className="flex min-w-0 items-center gap-2 text-ink-soft">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span className="truncate">{result.origin.display_name}</span>
              <ArrowRight className="h-3 w-3 shrink-0 text-subtle" />
              <span className="truncate">{result.destination.display_name}</span>
            </p>
            <Badge
              className={
                result.context.routing_provider === "mappls"
                  ? "border-success-line bg-success-soft text-success"
                  : result.context.routing_fallback
                    ? "border-warning-line bg-warning-soft text-warning"
                    : "border-line bg-surface-muted text-ink-soft"
              }
            >
              {providerLabel(result)}
            </Badge>
          </div>

          <div className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <TrafficMap
                incidents={result.disruptions}
                routes={mapRoutes}
                height={430}
                fitRoutes
                onSelect={setSelectedId}
              />
              <p className="mt-2 text-[0.8125rem] leading-5 text-muted">
                Blue line: calculated route. Green dashed line: alternative with fewer reported
                disruptions, when available. Markers are reported incidents, not live closures.
              </p>
            </div>

            <div className="space-y-4 xl:col-span-4">
              <Card className="overflow-hidden">
                <div className="border-b border-line px-4 py-3">
                  <h2 className="text-[0.9375rem] font-semibold text-ink">Along the route</h2>
                  <p className="mt-0.5 text-[0.8125rem] text-muted">
                    Reported disruptions near the line
                  </p>
                </div>
                {result.disruptions.length === 0 ? (
                  <div className="p-4">
                    <EmptyState
                      title="Nothing matched"
                      description="No collected record falls near this route. Check official advisories before travelling."
                      compact
                    />
                  </div>
                ) : (
                  <ul className="max-h-[360px] divide-y divide-line overflow-y-auto">
                    {result.disruptions.map((incident) => (
                      <li key={incident.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedId(incident.id)}
                          className="w-full px-4 py-3 text-left transition-colors hover:bg-surface-muted"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-[0.8125rem] font-medium leading-5 text-ink">
                              {incident.title}
                            </p>
                            <StatusBadge status={incident.status} />
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <CategoryBadge category={incident.category} />
                            <span className="text-[0.8125rem] text-muted">
                              {incident.location_name ?? "Location not reported"}
                            </span>
                            <span className="text-[0.8125rem] text-subtle">
                              {formatDistance(incident.distance_from_route_m)} away
                            </span>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              {result.suggested_alternative ? (
                <Card className="border-success-line">
                  <div className="px-4 py-4">
                    <p className="text-[0.8125rem] font-medium text-success">Alternative route</p>
                    <div className="mt-2 flex items-baseline gap-3">
                      <span className="text-[1.25rem] font-semibold tabular-nums text-ink">
                        {formatDistance(result.suggested_alternative.distance_m)}
                      </span>
                      <span className="text-[0.8125rem] text-muted">
                        {formatDuration(result.suggested_alternative.duration_s)} estimate
                      </span>
                    </div>
                    <p className="mt-2 text-[0.8125rem] leading-5 text-ink-soft">
                      {result.suggested_alternative.hazard_count} reported disruption
                      {result.suggested_alternative.hazard_count === 1 ? "" : "s"} near this
                      alternative, fewer than the primary route.
                    </p>
                  </div>
                </Card>
              ) : (
                <p className="px-1 text-[0.8125rem] leading-5 text-muted">
                  No alternative route with fewer reported disruptions is available.
                </p>
              )}
            </div>
          </div>

          <p className="text-[0.8125rem] leading-5 text-muted">
            Route by {providerLabel(result)}. Duration is a network estimate, not live traffic.
            Always follow official diversions.{" "}
            {result.context.routing_fallback && "Mappls was unavailable, so OSRM was used."}
          </p>
        </div>
      )}

      {!loading && !result && !requestError && (
        <div className="rounded-xl border border-dashed border-line bg-surface-muted px-5 py-10 text-center">
          <RouteIcon className="mx-auto h-6 w-6 text-subtle" aria-hidden="true" />
          <p className="mt-3 text-[0.9375rem] font-medium text-ink">
            Enter two Mumbai locations
          </p>
          <p className="mx-auto mt-1 max-w-md text-[0.8125rem] leading-5 text-muted">
            UrbanFlow will calculate a route and list the disruptions already collected near it.
          </p>
        </div>
      )}

      <IncidentDrawer
        incidentId={selectedId}
        onClose={() => setSelectedId(null)}
        onSelect={setSelectedId}
      />
    </>
  );
}
