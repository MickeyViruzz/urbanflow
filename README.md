# UrbanFlow — Smart Traffic & Road Disruption Intelligence

UrbanFlow is an academic **Data Engineering** project that collects public Mumbai traffic,
construction and weather data, processes it through a Python ETL pipeline, stores it in a
project database (SQLite locally, PostgreSQL in production), and presents it through a
FastAPI + React application. It runs locally with **no database server, Docker or cloud
account**.

The emphasis is on a traceable end-to-end data workflow: every record can be traced back to its
source, every collection attempt is logged, synthetic demonstration data is clearly separated from
live data, and all dashboard values are computed from database records.

## Live deployment

| Resource | URL |
| --- | --- |
| Web application | https://urbanflow-sandy.vercel.app |
| API documentation | https://urbanflow-api-0vv7.onrender.com/docs |
| Repository | https://github.com/MickeyViruzz/urbanflow |

The React frontend is deployed on **Vercel** and proxies `/api` to the FastAPI service on **Render**.
The hosted demo API uses a SQLite file because the free Render PostgreSQL instance expired; it
reseeds the labelled demo dataset on boot. For persistent data, set `DATABASE_URL` to a PostgreSQL
connection string. Free instances sleep after inactivity, so the first request can take up to a
minute to wake.

**For an evaluation or viva, prefer the local setup below.** It starts in seconds, needs no account,
database server or Docker, and is not affected by free-tier sleeping.

## Screenshots

![UrbanFlow landing page](docs/screenshots/landing.png)

![UrbanFlow overview dashboard](docs/screenshots/overview.png)

## What is implemented

- **Landing page** — a live briefing from the database, a short pipeline explanation, source status,
  and one clear route into the dashboard.
- **Theme and reading controls** — light/dark/system theme, three text sizes, keyboard focus and
  reduced-motion support.
- **Overview dashboard** — counts, disruption map, incident timeline, category mix,
  frequently affected locations, recent updates and announcements, weather alerts.
- **Interactive traffic map** — Leaflet + OpenStreetMap markers, category/status/location/date/origin
  filters and a full incident detail panel.
- **Road disruptions** — searchable, filterable and paginated table with full records, source links
  and descriptions.
- **Traffic analytics** — daily frequency, weekly and monthly patterns, category distribution,
  location hotspots, historical status trends and weather/incident comparison with explicit
  insufficient-data states.
- **Route checker** — Mumbai geocoding, Mappls (MapmyIndia) route calculation with an automatic
  OSRM fallback, corridor incident matching and alternatives where available. It never claims live
  traffic speeds.
- **Data sources & pipeline** — source status, last success, record counts, rejected/duplicate
  counts, run log, and an admin-token-protected manual refresh.
- **Platform analytics** — first-party page views, visits, searches, map interactions, incident
  views, route checks and feature usage, without personal identifiers.
- **About** — problem statement, objectives, architecture, data ethics, limitations and future
  scope.

Live sources currently integrated:

| Source | Method | Status |
| --- | --- | --- |
| Open-Meteo weather | REST API, no key | Working |
| OpenStreetMap roadworks | Overpass API | Working; records use an unconfirmed `unknown` status |
| Mumbai Traffic Police notices | BeautifulSoup + robots.txt check | Implemented; source is often unreachable from automated environments and failures are logged |
| UrbanFlow sample dataset | Deterministic generator, `origin=demo` | Working, clearly labelled |

## Architecture

```text
Public sources ──► Python extractors ──► normalise / classify / validate / dedupe ──► SQLite / PostgreSQL
                                                                                      │
                                     React + TypeScript ◄── FastAPI REST ◄───────────┘
                                           │
                                           └── first-party analytics events ──► database
```

Detailed Mermaid diagrams are in **[docs/architecture.md](docs/architecture.md)**: system
architecture, ingestion sequence, data model and runtime topology.

### Repository layout

```text
urbanflow/
├── backend/
│   ├── app/                 FastAPI application, models, schemas, routers, services
│   ├── etl/                 readers, normaliser, NLP, loaders, CLI pipeline, sample generator
│   ├── tests/               Pytest suite (API, ETL, NLP, route logic)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      layout, design system, charts, map, drawers
│   │   ├── pages/           Overview, Map, Disruptions, Analytics, Platform analytics,
│   │   │                    Route checker, Data pipeline, About
│   │   └── lib/             typed API client, types, formatting, analytics
│   └── package.json
├── database/schema.sql      documented pg_dump schema snapshot
├── docs/                    architecture and sample dataset documentation
├── scripts/                 local SQLite + optional PostgreSQL setup scripts
├── docker-compose.yml       optional PostgreSQL container
└── Makefile
```

## Technology stack

**Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Recharts, Leaflet / React-Leaflet.
**Backend:** Python 3.12, FastAPI, Pydantic, SQLAlchemy 2.
**Data engineering:** Requests, BeautifulSoup, pandas, scikit-learn, NLTK.
**Database:** SQLite by default for the local demo; PostgreSQL 16 for production (one
SQLAlchemy model and constraint set for both, plus a documented `database/schema.sql`).
**External services:** OpenStreetMap Overpass, Open-Meteo, Nominatim, Mappls (MapmyIndia), OSRM
(fallback).

No Kafka, Kubernetes, Redis or cloud infrastructure is required.

## Quick start (local, no database server)

### Prerequisites

- Python **3.10+** (3.12 recommended). If [uv](https://docs.astral.sh/uv/) is installed, setup
  creates Python 3.12 automatically in a project-local `.venv`.
- Node.js **20+** and npm.
- Internet access for live sources and external APIs; the labelled sample dataset works offline.
- **No PostgreSQL, Docker or cloud account is required.** The demo uses a SQLite file at
  `backend/data/urbanflow.db`.

### Two commands

```bash
make setup   # install backend + frontend, create the SQLite schema, seed demo data
make dev     # start FastAPI and Vite together
```

Open **http://localhost:5173**. API docs are at **http://localhost:8000/docs**; if port 8000 is
already in use, `make dev` automatically selects the next free port (8010+) and prints the URL.

`make setup` is idempotent: it keeps an existing environment and does not duplicate demo records.

### Manual setup (equivalent)

```bash
# 1. Backend, SQLite schema and demonstration dataset
cd backend
uv venv --python 3.12 .venv             # or: python3.12 -m venv .venv
uv pip install --python .venv/bin/python -r requirements.txt
cp .env.example .env
.venv/bin/python -m etl.run_pipeline --init-db --seed-demo

# 2. API (terminal 1)
.venv/bin/uvicorn app.main:app --reload --port 8000

# 3. Frontend (terminal 2)
cd ../frontend
npm install --include=dev
npm run dev
```

### Optional PostgreSQL mode

The same code runs against PostgreSQL 16. Start the bundled project-local cluster (or use Docker),
set the URL in `backend/.env`, and apply the migration once:

```bash
make db-start                 # local cluster on port 5433 (or: docker compose up -d)
# backend/.env
DATABASE_URL=postgresql+psycopg://urbanflow@localhost:5433/urbanflow
make migrate
```

### Five-minute demo walkthrough

Useful for an evaluation or viva:

1. Run `make setup && make dev`, open **http://localhost:5173**, then choose **Open dashboard**.
   The theme and text-size controls are in the top-right corner.
2. **Overview** — 172 labelled demo incidents, disruption map, category mix, weather alerts.
3. **Traffic map** — filter by category, status, location or origin; click a marker.
4. **Road disruptions** — search `Bandra`, filter by status, open a record's source and summary.
5. **Route checker** — try `Bandra West` → `Andheri West`; reported corridor incidents and the
   route alternative are shown separately (routing needs internet; Mappls is used when a key is
   configured, otherwise OSRM).
6. **Traffic analytics** — change the date range; the weather comparison shows an explicit
   insufficient-data state when the overlap is small.
7. **Data pipeline** — source status, run log, duplicate/rejected counts, and the admin refresh
   endpoint (local token: `urbanflow-admin`).
8. **About** — problem statement, architecture, data ethics and limitations.
9. **Tests and build** — `cd backend && .venv/bin/pytest` (43 tests) and
   `cd frontend && npm run build`.

Optional live collection (internet required; failures are logged, not invented):

```bash
cd backend && .venv/bin/python -m etl.run_pipeline --all
```

## Configuration

`backend/.env` (copy from `backend/.env.example`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | SQLite file at `backend/data/urbanflow.db` | SQLAlchemy URL; set a `postgresql+psycopg://` URL for PostgreSQL |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed browser origins |
| `ADMIN_TOKEN` | `urbanflow-admin` in `.env.example`; empty disables refresh | Protects the manual pipeline refresh endpoint; change outside local demos |
| `DEMO_AUTOSEED` | `true` | Seed the labelled sample dataset when the database is empty |
| `MAPMYINDIA_API_KEY` | empty | Mappls routing key; when empty, OSRM is used |
| `MAPMYINDIA_BASE_URL` | `https://route.mappls.com` | Mappls routing base URL |
| `OSRM_BASE_URL` | `https://router.project-osrm.org` | Fallback routing service |
| `NOMINATIM_URL` | `https://nominatim.openstreetmap.org` | Address geocoding fallback |
| `HTTP_USER_AGENT` | academic-project string | Identifies requests to public services |
| `TRAFFIC_POLICE_URL` | official Mumbai Traffic Police URL | Configurable notice source |

The frontend uses relative `/api` calls in development through the Vite proxy. For a production
build, set `VITE_API_BASE_URL` in `frontend/.env` to the API origin.

### Routing provider

Set `MAPMYINDIA_API_KEY` in `backend/.env` to use Mappls (MapmyIndia) as the primary routing
provider. If the key is missing or the request fails, the route check falls back to OSRM
automatically. The API response reports `routing_provider`, `routing_engine`, `routing_fallback`
and a short `routing_fallback_reason`.

Get a key from the [Mappls console](https://auth.mappls.com/console/) and follow
**[docs/mapmyindia.md](docs/mapmyindia.md)** for setup, verification and troubleshooting.

## Data pipeline

```bash
cd backend

# create tables and source records
.venv/bin/python -m etl.run_pipeline --init-db

# seed 172 labelled demo incidents + sample weather
.venv/bin/python -m etl.run_pipeline --seed-demo

# collect all live sources (weather, OSM roadworks, traffic police attempt)
.venv/bin/python -m etl.run_pipeline --all

# individual collectors
.venv/bin/python -m etl.run_pipeline --weather
.venv/bin/python -m etl.run_pipeline --osm
.venv/bin/python -m etl.run_pipeline --traffic-police

# recompute time-based active/upcoming/resolved statuses (unknown is preserved)
.venv/bin/python -m etl.run_pipeline --refresh-statuses

# print a pandas data-quality report (origin/category split, missing fields, coverage)
.venv/bin/python -m etl.run_pipeline --quality-report
```

Each run writes a `collection_logs` row with status and counts. Re-running collectors does not
duplicate records: incidents are fingerprinted, and weather observations are unique per day/source.
Changed records are updated and counted separately.

### Record status and precision

- `active`, `upcoming` and `resolved` are derived from the start and end dates of time-based
  records and refreshed on API startup.
- `unknown` is used when a source does not confirm an operational status — currently OpenStreetMap
  construction tags. The status refresh never overwrites `unknown` with a time-derived value.
- `location_precision` is `locality` (approximate gazetteer centroid), `segment` (OpenStreetMap
  road-segment centre) or `unknown` (no coordinates). No record claims an exact incident position.
- The dashboard construction KPI reports active records plus OSM-mapped construction separately;
  active-disruption counts do not include unconfirmed OSM records.

### Pipeline stages

1. **Extract** — Requests + BeautifulSoup for HTML notices; JSON APIs for Overpass and Open-Meteo.
2. **Transform** — remove markup, normalise whitespace, parse IST dates, classify category, extract
   locations against a Mumbai gazetteer, generate an extractive summary.
3. **Validate** — required title/description/start time, HTTP URL checks, Mumbai coordinate bounds.
4. **Deduplicate** — stable SHA-256 fingerprints and content hashes; source/external-ID matching.
5. **Load** — write to the project database (SQLite locally, PostgreSQL in production) with
   attribution, `origin`, raw payload and timestamps.
6. **Log** — record success, failure reasons, fetched/inserted/updated/duplicates/rejected counts.

### Sources and compliance

- **OpenStreetMap** data is © OpenStreetMap contributors, licensed under ODbL 1.0. Roadworks are
  read through the public Overpass API and linked back to their OSM way. OSM does not confirm an
  active closure or start/end dates, so these records use `status = "unknown"` and
  `location_precision = "segment"` (the road-segment centre, not an incident position).
- **Open-Meteo** provides daily Mumbai weather data under CC BY 4.0; no API key is needed.
- **Mumbai Traffic Police** notices are treated as public government information. The scraper
  fetches `robots.txt` first and refuses to collect when the policy cannot be verified. The site is
  often unreachable from academic/automated environments; this is recorded as a failed run and is
  not replaced with invented records.
- **Nominatim** and **OSRM** are public demo services with usage limits. Calls are cached/rate-limited
  for geocoding; this project is not intended for production traffic.
- No restricted site is bypassed and no data is scraped from sources that prohibit automated access.

## Demonstration data

A synthetic dataset is included for offline evaluation: **172 incidents** and **126 weather
observations**. It is deterministic, generated in-repository, labelled `origin=demo`, and shown with
a demo badge and dashboard notice. Live and demo records remain separate and can be filtered apart.

Reset or regenerate it:

```bash
cd backend
.venv/bin/python -m etl.run_pipeline --seed-demo --force-demo
```

The labelled demo set is refreshed automatically when it is more than 14 days old; live records are
never affected. Read **[docs/sample-dataset.md](docs/sample-dataset.md)** for composition, labels and
limitations.

## API overview

All endpoints are under `/api`. Interactive OpenAPI documentation is available at `/docs`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | API and database health |
| GET | `/api/dashboard?days=30` | Database-driven overview payload |
| GET | `/api/incidents` | Paginated incidents; status is `active`, `upcoming`, `resolved` or `unknown`; supports search/category/location/date/origin filters |
| GET | `/api/incidents/map` | Incidents with coordinates for the map |
| GET | `/api/incidents/{id}` | Full incident plus related records |
| GET | `/api/analytics/traffic?days=90` | Frequency, weekly/monthly, categories, locations, weather, status trends |
| GET | `/api/meta` | Categories, statuses, locations, dataset metadata |
| POST | `/api/route/check` | Geocode → Mappls route (OSRM fallback) → corridor incident matching and alternatives |
| GET | `/api/sources` | Source status, latest runs, record counts |
| GET | `/api/pipeline/logs` | Collection log history |
| POST | `/api/pipeline/run` | Admin-token-protected background collection trigger |
| POST | `/api/analytics/events` | Record a first-party analytics event |
| GET | `/api/analytics/website?days=30` | Platform usage report |

Example route request:

```bash
curl -X POST http://localhost:8000/api/route/check \
  -H "Content-Type: application/json" \
  -d '{"origin": "Bandra West", "destination": "Andheri West"}'
```

The response labels **reported disruptions within the corridor** and any **suggested alternative**
separately. It also reports whether Mappls or the OSRM fallback produced the geometry. Durations are
network estimates, not live traffic. If no matching incident is found, the response states that only
the collected dataset was checked, not that the route is clear.

## Upgrading an existing database

Fresh databases (including the default SQLite file) get the current schema automatically from
SQLAlchemy. Existing PostgreSQL installations should apply the included idempotent migration:

```bash
./scripts/migrate.sh
# or: make migrate
```

For SQLite, the script detects the default local database and exits without doing anything. The
migration is idempotent and also adds the category/severity/status/precision constraints; it must be
applied before starting an old PostgreSQL database with this version of the application.

## Testing

```bash
cd backend
.venv/bin/pytest
```

The test suite uses a throwaway SQLite database in `backend/.test-data/`, so no database server is
needed. Set `TEST_DATABASE_URL` to run the same suite against PostgreSQL. It covers:

- text cleaning, tokenisation, classification, location extraction and summaries;
- the BeautifulSoup traffic-notice parser against an offline HTML fixture, including notice
  filtering, date parsing, source URLs and location extraction;
- date parsing, validation, coordinate bounds and fingerprint generation;
- incident and weather deduplication/update loading;
- API endpoints, filtering, dashboard aggregation, analytics, sources and admin-token protection;
- route corridor distance, alternative-route recommendation and same-endpoint validation;
- weather archive/forecast merge semantics and OSM parser mapping;
- unknown-status preservation during refresh and empty-dataset analytics;
- the pandas data-quality report.

The suite also covers OSM parsing, unknown-status preservation during refreshes, and empty-dataset
dashboard/analytics behaviour. Tests do not call external HTTP services.

Frontend validation:

```bash
cd frontend
npm run typecheck
npm run build
```

## Design and engineering decisions

- **One SQLAlchemy schema across SQLite and PostgreSQL** rather than microservices keeps the
  project explainable and reproducible locally.
- **Explicit provenance**: `data_sources`, `source_url`, `origin`, `external_id` and collection logs
  make every stored record traceable.
- **Demo/live separation**: synthetic records are never mixed invisibly with live data.
- **No PostGIS**: centroid-level corridor matching does not require spatial extensions; the trade-off
  is documented.
- **Explainable NLP**: TF-IDF + linear SVM plus deterministic rules; no mandatory transformer
  download.
- **Honest route analysis**: routing geometry comes from Mappls when configured, with OSRM as a
  fallback, but incident matching is corridor proximity. The UI avoids “fastest route” or
  “real-time traffic” claims.
- **Privacy-conscious analytics**: no cookies, IPs, user agents or account identifiers; only event
  type, page path, optional structured metadata and a hashed session ID.

## Limitations

- No live traffic-speed provider; route durations are network estimates. Mappls coverage depends on
  the account and key; OSRM is used as a fallback.
- Official Mumbai Traffic Police data may be unavailable; the scraper is implemented but
  intermittent, and failures are logged.
- Coordinates are often locality centroids; 350 m corridor matching may miss or over-include
  records. OpenStreetMap roadworks show a road-segment centre and are stored with an **unknown
  status** because OSM does not confirm an active closure or its dates.
- Weather/incident correlation is descriptive and can be based on a limited overlap. The UI shows
  an explicit insufficient-data state where appropriate.
- The administrative token is a local protection mechanism, not a complete user authentication
  system.
- Mapped OpenStreetMap records are retained historically even when absent from a later OSM snapshot. Route checks consider unknown-status mapped records only when they were last edited within 12 months.
- Records with an unknown status are included in total/category/location views but are not counted as active disruptions. Analytics date axes use the source-recorded date (for OSM, the last-edit date) and label that basis.
- The application is scoped to Mumbai and is not an official traffic-control or navigation product.

## Future scope

Formal municipal/IMD data access, scheduled collection with alerting, PostGIS/road-network snapping,
a human verification workflow, richer hotspot/seasonality analysis, saved routes with opt-in
notifications, and a production-grade auth and deployment setup.

## Documentation

- [System architecture and data flow diagrams](docs/architecture.md)
- [Viva guide: what to show and what to say](docs/viva-guide.md)
- [Mappls (MapmyIndia) routing setup](docs/mapmyindia.md)
- [Hosting and deployment guide](docs/deployment.md)
- [Demonstration dataset details](docs/sample-dataset.md)
- [Database schema notes](database/README.md)
- FastAPI OpenAPI docs at `/docs` when the API is running

## Attribution

© OpenStreetMap contributors (ODbL 1.0) · Weather data by Open-Meteo (CC BY 4.0) · Routing by
Mappls (MapmyIndia), with OSRM as a fallback · Geocoding by Nominatim. Mumbai Traffic Police notices
are public government information used for academic, non-commercial analysis.

UrbanFlow is an academic project. It is not affiliated with any government agency and must not be
used as an official source of traffic instructions.
