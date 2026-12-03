# Database

UrbanFlow uses SQLite for the default local demo (`backend/data/urbanflow.db`) and PostgreSQL 16
for production or advanced local use. Both share the same SQLAlchemy models and constraints.

## Initialisation

The application creates tables with SQLAlchemy's metadata and registers source definitions:

```bash
cd backend
.venv/bin/python -m app.init_db
```

This command is safe to run repeatedly. It is also invoked automatically by the ETL pipeline
(`--init-db`) and by the FastAPI startup lifespan.

## `schema.sql`

The default SQLite schema is created automatically by SQLAlchemy; no SQL file is needed. The
PostgreSQL snapshot below is provided for documentation and manual database setup, not applied
automatically:

```bash
createdb urbanflow
psql -d urbanflow -f database/schema.sql
```

If you use this file, still run the backend with `DEMO_AUTOSEED=true` or seed data through the
pipeline afterwards.

## Tables

| Table | Purpose |
| --- | --- |
| `data_sources` | Attribution and metadata for every collector or sample dataset |
| `incidents` | Normalised traffic, construction and disruption records |
| `weather_observations` | Daily Mumbai observations and short-term forecasts |
| `collection_logs` | Per-attempt ETL audit trail, including failures and rejected counts |
| `analytics_events` | Privacy-conscious first-party website analytics events |

## Migrations

Initialisation uses SQLAlchemy metadata for fresh databases. Incremental changes are kept as
numbered SQL migrations:

```bash
./scripts/migrate.sh
# or: make migrate
```

`001_incident_authenticity.sql` is idempotent. It updates legacy OSM records to
`status = 'unknown'`, changes `location_precision` from `exact` to `segment`, aligns OSM dates with
the OSM last-edit timestamp, and adds category/severity/status/precision check constraints.

After applying schema changes, refresh the documented snapshot:

```bash
pg_dump -h 127.0.0.1 -p 5433 -U urbanflow -d urbanflow --schema-only \
  --no-owner --no-privileges > database/schema.sql
```

## Local development

The default local mode needs no database server: `make setup` creates the SQLite file and seeds it.
For PostgreSQL, `scripts/start_db.sh` creates a cluster in `.localdb/` on port **5433** and creates
the `urbanflow` database. Set `DATABASE_URL=postgresql+psycopg://urbanflow@localhost:5433/urbanflow`
in `backend/.env` to use it. The cluster is separate from any system PostgreSQL service.

The local cluster uses trust authentication for developer convenience. It is not a production
database configuration.
