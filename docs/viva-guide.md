# UrbanFlow — viva guide

A page-by-page script and a project knowledge bank for the mini-project evaluation.

Keep the core sentence in mind for every answer:

> **UrbanFlow turns scattered public Mumbai road data into one traceable view. The value is the
> pipeline behind the map: every record keeps its source, every run is logged, and failures are
> recorded instead of hidden.**

---

## 0. Before she arrives

Run the app locally. It is faster and more reliable than the hosted demo.

```bash
cd /Users/mickey/SIH/urbanflow
make setup
make dev
```

- Open **http://localhost:5173**.
- Keep a second terminal ready for `make test`.
- Check that the map tiles load and that a route check returns a result.
- Have the live URLs ready in case she asks: https://urbanflow-sandy.vercel.app and
  https://urbanflow-api-0vv7.onrender.com/docs

If you must use the hosted version, open the API health URL once first so the free instance wakes up:
https://urbanflow-api-0vv7.onrender.com/api/health

---

## 1. The 30-second opening

Say this when she asks "what is this project" or "what is the use".

> "UrbanFlow is a data engineering project for Mumbai road disruptions. Public traffic notices,
> OpenStreetMap roadworks and weather data are scattered and inconsistent. I built a pipeline that
> collects them, cleans and validates them, removes duplicates, and stores them with the original
> source attached. Then a web interface lets a user see the disruptions and check whether any are
> reported near a route. The main contribution is the traceable data pipeline, not just the map."

Then stop. Let her ask. Do not monologue.

### The three uses, if she pushes on usefulness

1. **Commuters** can check whether a reported disruption is near their route.
2. **Analysts** can see where disruptions cluster, which categories dominate, and how weather
   overlaps with reports.
3. **Academically**, it demonstrates the full data engineering lifecycle: ingest, validate,
   transform, deduplicate, store, query, visualise and test.

---

## 2. Page-by-page script

Open each page, say one or two sentences, point at one thing, then move on. Roughly 60–90 seconds per
page.

### Landing page (`/`)

**Do:** open the site, point at the live briefing card.

**Say:**
> "This is the entry point. The briefing numbers come from the database, not hard-coded HTML. It
> shows active disruptions, closures and roadworks, plus the latest records. The theme and text-size
> controls are here for accessibility."

**Then:** click **Open dashboard**.

### Overview (`/overview`)

**Do:** point at the demo banner, then the stat cards, then the map.

**Say:**
> "This is the current picture: total records, active disruptions, road closures, construction and
> weather alerts. The banner is deliberate: 172 records are labelled demo data, so nobody mistakes
> sample data for live data. Every number is computed from stored records."

**Do not:** read every number.

### Map (`/map`)

**Do:** filter Category = Accident, click a marker.

**Say:**
> "This is a geographic view of the same records. Opening a marker shows the full record: its
> source, its status, and its location precision. Locations are locality centroids or OSM
> road-segment centres, not exact incident positions, and the record says so."

**Why this matters:** it shows provenance and honest precision.

### Disruptions (`/disruptions`)

**Do:** search `Bandra`, open one record.

**Say:**
> "This is the searchable record table. Search, category and status are visible; the advanced
> filters are collapsed so the page stays simple. Every row keeps its source and whether it is live
> or demo."

### Route check (`/route-check`) — the highlight

**Do:** `Bandra West` → `Andheri West`, click **Check route**.

**Say:**
> "This is where the data becomes useful. It geocodes both locations, calculates a route, and
> matches collected disruptions within a 350 metre corridor around the route. The route provider is
> Mappls, India's MapmyIndia, with an automatic OSRM fallback if the key is missing or the request
> fails. The badge shows which provider was used."

**Point at the footnote and say:**
> "The duration is a network estimate, not live traffic, and if no disruption is found, the app says
> only that nothing in the collected dataset matched. It never claims the road is clear."

### Analytics (`/analytics`)

**Do:** change the range to 30 days, point at the weather comparison card.

**Say:**
> "These are descriptive analytics from the stored records: frequency, weekly and monthly patterns,
> categories, hotspots and status trends. The weather comparison deliberately shows an
> insufficient-data state when the overlap is small, instead of drawing a misleading correlation."

### Data pipeline (`/data-sources`)

**Do:** point at the four stages, then the source table, then the run log.

**Say:**
> "This is the operational view. Four stages: collect, validate, interpret, store. Each source shows
> its status and its last successful run. Every run logs how many records were fetched, inserted,
> updated, skipped as duplicates, or rejected. If a source fails, the failure is logged with the
> reason."

**Only if the internet is reliable:** open **Run collection**, enter the local admin token
`urbanflow-admin`, and run it. Otherwise do not risk a live demo failing.

### Platform usage (`/platform-analytics`)

**Say:**
> "This is first-party usage analytics for this application only: page views, searches, map
> interactions and route checks. There are no cookies, IP addresses or user identifiers, and the
> session id is hashed."

### About (`/about`)

**Say:**
> "This states the scope and the limits: public data, source attribution, no live traffic speeds,
> approximate locations, and the fact that this is not an official traffic service."

### Terminal proof

```bash
make test
```

**Say:**
> "The backend suite covers the API, ETL, text classification, parsers, deduplication, route logic
> and the Mappls-to-OSRM fallback."

---

## 3. Project knowledge bank

### What it is

UrbanFlow is an academic **data engineering** project. It collects public Mumbai road-disruption
data, processes it through a Python ETL pipeline, stores it in a database, and presents it through a
FastAPI + React application. It runs locally with no database server, Docker or cloud account.

### Architecture in one line

**Public sources → Python extractors → clean, classify, validate, deduplicate → database → FastAPI → React.**

### The verified numbers

| Fact | Value |
| --- | --- |
| Demo incidents | 172 |
| Demo weather observations | 126 |
| Incident categories | 7 |
| Statuses | 4: active, upcoming, resolved, unknown |
| Severities | 3: low, medium, high |
| Origins | 2: live, demo |
| Mumbai gazetteer places | 62 (54 localities) |
| Registered data sources | 5 |
| Backend tests | 47 passing |
| Backend Python | ~36 files, ~4,700 lines |
| Frontend | ~26 files, ~6,300 lines |
| Route corridor | 350 m |

### The six pipeline stages

1. **Extract** — Requests and BeautifulSoup for HTML notices; JSON APIs for Overpass and Open-Meteo.
2. **Transform** — strip markup, normalise whitespace, parse dates in IST, classify the category,
   extract Mumbai locations from a gazetteer, generate an extractive summary.
3. **Validate** — required title, description and start time; HTTP URL checks; Mumbai coordinate
   bounds.
4. **Deduplicate** — stable SHA-256 fingerprints and content hashes, plus source/external-ID
   matching.
5. **Load** — write to the database with attribution, origin, raw payload and timestamps.
6. **Log** — record success, failure reason, and fetched/inserted/updated/duplicate/rejected counts.

### Technology and why

| Part | Choice | Reason |
| --- | --- | --- |
| Backend | Python, FastAPI | Fast, typed, automatic OpenAPI docs |
| ORM | SQLAlchemy 2 | One model for SQLite and PostgreSQL |
| Local database | SQLite | Zero setup for the demo, no server |
| Production database | PostgreSQL | Proper production database |
| Frontend | React, TypeScript, Vite | Component UI, typed API, fast build |
| Styling | Tailwind CSS | Small, consistent design tokens |
| Charts | Recharts | Simple SVG charts |
| Map | Leaflet + OpenStreetMap | Free, no key |
| NLP | scikit-learn, NLTK | Explainable classification, no big download |
| Routing | Mappls, OSRM fallback | Better India coverage, with a free fallback |

### The data sources

| Source | Method | Notes |
| --- | --- | --- |
| Open-Meteo | REST API, no key | Daily Mumbai weather and forecast |
| OpenStreetMap roadworks | Overpass API | Road segments tagged as construction; status unknown |
| Mumbai Traffic Police | BeautifulSoup + robots.txt check | Often unreachable; failures logged, not faked |
| UrbanFlow demo dataset | Deterministic generator | Labelled `origin=demo`, works offline |
| Demo weather | Deterministic generator | Fallback weather, labelled |

### The NLP, in one paragraph

> "The text is cleaned by stripping HTML and normalising whitespace. It is tokenised with NLTK and
> stopwords are removed. A TF-IDF vectoriser with unigrams and bigrams feeds a linear SVM trained on
> a small in-repo labelled notice corpus. Deterministic keyword rules act as a guardrail and a
> fallback. Locations are matched against a curated Mumbai gazetteer, so no model invents a place.
> The summary is extractive: sentences are scored by content-word frequency."

### Why `unknown` status exists

> "OpenStreetMap construction tags describe mapped infrastructure, not a confirmed active closure or
> its dates. Instead of guessing, those records are stored with status `unknown`. The status refresh
> never overwrites `unknown` with a time-derived value."

### Why demo data exists

> "So the project can be evaluated without depending on an unreliable public source or the internet.
> Demo records are generated deterministically, stored with `origin=demo`, and labelled everywhere
> in the interface."

---

## 4. Likely questions and short answers

**"What is the use of this project?"**
> "It turns scattered public road data into one traceable view and a route check. The value is the
> pipeline: collection, validation, cleaning, deduplication, provenance and logging."

**"Why not just use Google Maps?"**
> "It is not competing with Google Maps as a navigation product. Google Maps is commercial
> navigation. This project demonstrates the data engineering behind a disruption view: collecting
> heterogeneous public data, cleaning it, keeping provenance, and applying it to a route."

**"Is this live?"**
> "OpenStreetMap and Open-Meteo are live. The traffic-police source is intermittent. The 172
> incidents in the local demo are labelled synthetic data so the project can be evaluated offline."

**"How do you know the data is correct?"**
> "I do not claim it is perfect. I validate fields, URLs and coordinates, deduplicate records, and
> store the source and classification method. The UI shows uncertainty instead of hiding it."

**"What happens if a source fails?"**
> "The run is logged as failed or partial with the reason. The project does not fabricate
> replacement records."

**"Why is the traffic police source failing?"**
> "The scraper checks robots.txt first. If permission cannot be verified, it refuses and logs the
> failure. That is a deliberate policy decision, not a bug."

**"Why SQLite locally and PostgreSQL in production?"**
> "SQLite makes the demo zero-setup. PostgreSQL is the production target. The same SQLAlchemy models
> and constraints serve both."

**"What does MapMyIndia/Mappls do?"**
> "It is the primary routing provider for better India coverage. If the key is missing or the
> request fails, the app falls back to OSRM and reports which provider was used."

**"What is the admin token?"**
> "A lightweight guard for the manual data-refresh endpoint. It is not full authentication."

**"What are the limitations?"**
> "No live traffic speeds, approximate locations, intermittent traffic-police data, and corridor
> matching can miss or over-include records. Those limits are stated in the About page and README."

**"What would you do next?"**
> "Formal municipal data access, scheduled collection with alerting, PostGIS road-network snapping,
> a human verification workflow, and saved routes with opt-in notifications."

**"Did you write all of this?"**
> "I designed and built the pipeline, API, route logic and interface. I used AI assistance for parts
> of the implementation and reviewed and tested the result. The tests and the run logs are how I
> verify it works."

Answer that last one honestly. It is far safer than denying it and being caught.

---

## 5. If she is harsh

Use this four-step pattern:

1. **Concede:** "That is a fair limitation."
2. **State the scope:** "This mini project focuses on the pipeline and traceability."
3. **Give evidence:** "What it does demonstrate is collection, validation, deduplication, provenance
   and a route-based application."
4. **Stop talking.** Let her respond. Do not fill silence with new claims.

A confident "that is out of scope, but the architecture allows it" is stronger than pretending the
project does everything.

---

## 6. Honesty rules

Never claim:

- live traffic speeds
- a guaranteed fastest route
- that it is an official traffic system
- that all data is real-time
- that it predicts traffic with AI
- that the traffic-police data is reliably collected

Admitting these limits makes every other claim credible.

---

## 7. Five-minute rehearsal checklist

- [ ] `make dev` starts both servers
- [ ] Landing page shows the live briefing
- [ ] Dashboard banner says demo data is included
- [ ] Map marker opens a record
- [ ] Search `Bandra` returns results
- [ ] Route check returns distance, time and a provider badge
- [ ] Analytics weather card shows its insufficient-data state honestly
- [ ] Data pipeline shows source statuses and a run log
- [ ] `make test` shows 47 passing
- [ ] You can say the core sentence without reading it
