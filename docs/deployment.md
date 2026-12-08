# Hosting UrbanFlow

UrbanFlow has three parts:

1. a **React static build**,
2. a **FastAPI service**,
3. a **database** (SQLite for a demo, PostgreSQL for production).

You can host them together or separately. This guide covers the practical options, including the
cheapest managed path and a single-VPS setup.

> **Shared hosting warning:** a PHP-only shared host or a WordPress host cannot run FastAPI. You
> need either a Python application host, a container host, or a VPS where you control the process.
> Hostinger VPS, DigitalOcean, Hetzner and similar VPS plans work. Hostinger's shared web hosting
> does not run this backend.

## Option A: Render API + Vercel frontend (current demo)

The repository contains `render.yaml` for the API only. It creates `urbanflow-api` with a SQLite
file, so the free demo does not depend on an expiring PostgreSQL instance. The React frontend is
deployed on Vercel and proxies `/api` to this service.

1. Push the repository to GitHub.
2. In Render, choose **New Blueprint** and select the repository.
3. Render creates `urbanflow-api` (Python web service) with SQLite.
4. Set `MAPMYINDIA_API_KEY` on `urbanflow-api` in the Render dashboard. It is marked `sync: false`
   in the blueprint so the secret is not committed.
5. Deploy the frontend to Vercel using the steps in the Vercel section below.
6. Open the API health endpoint and confirm `database: ok`. The API seeds the labelled demo
   dataset on first boot.

SQLite data resets when the Render service redeploys or restarts. That is acceptable for a demo
because `DEMO_AUTOSEED=true` reseeds it. For persistent data, set `DATABASE_URL` to a PostgreSQL
connection string.

Free Render instances sleep after inactivity. For a demo or viva, run locally instead.

## Option B: Separate cheap/free services

This is usually the cheapest managed setup.

| Part | Good options |
| --- | --- |
| Frontend | Cloudflare Pages, Netlify, Vercel |
| API | Render, Railway, Fly.io, Koyeb |
| PostgreSQL | Neon, Supabase, Render PostgreSQL |

### Frontend

Build command:

```bash
npm ci && npm run build
```

Output directory:

```text
dist
```

Environment variable:

```dotenv
VITE_API_BASE_URL=https://your-api.example.com
```

Add a catch-all rewrite to `index.html` so client-side routes work:

```text
/*  ->  /index.html   (200)
```

### API

Build command:

```bash
pip install -r requirements.txt
```

Start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Environment variables:

```dotenv
DATABASE_URL=postgresql+psycopg://user:password@host:5432/urbanflow
CORS_ORIGINS=https://your-frontend.example.com
ADMIN_TOKEN=change-this
DEMO_AUTOSEED=true
MAPMYINDIA_API_KEY=your-mappls-key
```

Apply the PostgreSQL migration once if you are reusing an existing database:

```bash
make migrate
```

### Database

Create a PostgreSQL database and copy its connection string. Use the `postgresql+psycopg://` scheme
so SQLAlchemy selects the psycopg driver.

PostGIS is not required.

### Vercel frontend + Render API

This repository includes `frontend/vercel.json`, which is set up for Vercel:

1. Import the GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Keep the build command `npm run build` and output directory `dist`.
4. Deploy. Leave `VITE_API_BASE_URL` empty.

The Vercel rewrite sends `/api/*` to the Render API:

```json
{
  "source": "/api/:path*",
  "destination": "https://urbanflow-api-0vv7.onrender.com/api/:path*"
}
```

Because the browser calls `/api` on the same Vercel origin, CORS is not involved. If the Render API
URL changes, update `frontend/vercel.json`.

If you prefer direct browser calls to Render instead, set `VITE_API_BASE_URL` in the Vercel project
to the Render API origin and add the Vercel domain to `CORS_ORIGINS` on Render.

Render free instances sleep. Open `https://urbanflow-api-0vv7.onrender.com/api/health` once before
a demo so the first request is not cold.

## Option C: One VPS (Hostinger, DigitalOcean, Hetzner)

A small Linux VPS can host the API, the static frontend and SQLite or PostgreSQL on one machine.

### 1. Install the runtime

```bash
sudo apt update
sudo apt install -y python3.12 python3.12-venv nginx git
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

Optional, for PostgreSQL:

```bash
sudo apt install -y postgresql
```

### 2. Put the code on the server

```bash
sudo mkdir -p /opt/urbanflow
sudo chown "$USER":"$USER" /opt/urbanflow
git clone https://github.com/MickeyViruzz/urbanflow.git /opt/urbanflow
```

### 3. Build the backend

```bash
cd /opt/urbanflow/backend
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
```

Edit `.env`:

```dotenv
DATABASE_URL=postgresql+psycopg://urbanflow:password@127.0.0.1:5432/urbanflow
CORS_ORIGINS=https://urbanflow.example.com
ADMIN_TOKEN=change-this
DEMO_AUTOSEED=true
MAPMYINDIA_API_KEY=your-mappls-key
```

For a single-user demo you can skip PostgreSQL and keep the default SQLite file at
`backend/data/urbanflow.db`.

Initialise and seed:

```bash
.venv/bin/python -m etl.run_pipeline --init-db --seed-demo
```

### 4. Build the frontend

```bash
cd /opt/urbanflow/frontend
npm ci
npm run build
```

If the API is on the same domain behind `/api`, leave `VITE_API_BASE_URL` empty.

### 5. Run the API with systemd

Create `/etc/systemd/system/urbanflow-api.service`:

```ini
[Unit]
Description=UrbanFlow API
After=network.target

[Service]
User=www-data
WorkingDirectory=/opt/urbanflow/backend
EnvironmentFile=/opt/urbanflow/backend/.env
ExecStart=/opt/urbanflow/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now urbanflow-api
```

### 6. Reverse proxy with Caddy or Nginx

Caddy gives you HTTPS automatically:

```caddyfile
urbanflow.example.com {
    root * /opt/urbanflow/frontend/dist
    handle /api/* {
        reverse_proxy 127.0.0.1:8000
    }
    handle {
        try_files {path} /index.html
        file_server
    }
}
```

Equivalent Nginx:

```nginx
server {
    listen 80;
    server_name urbanflow.example.com;

    root /opt/urbanflow/frontend/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Then add HTTPS with Certbot or Caddy.

## Docker

The repository includes a PostgreSQL `docker-compose.yml`. The application itself is not
containerised; if you add a Dockerfile, use a Python base image for the API and an Nginx image for
the frontend build. Keep the database on a named volume.

## Environment checklist

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | API | SQLite or PostgreSQL connection string |
| `CORS_ORIGINS` | API | The exact frontend origin, including `https://` |
| `ADMIN_TOKEN` | API | Protects the manual collection endpoint |
| `DEMO_AUTOSEED` | API | Seeds the labelled demo dataset when empty |
| `MAPMYINDIA_API_KEY` | API | Mappls routing key; OSRM is used when empty |
| `OSRM_BASE_URL` | API | Fallback routing service |
| `VITE_API_BASE_URL` | Frontend build | API origin when frontend and API are on different domains |

## Custom domain

1. Point an `A` record (VPS) or the provider's recommended record (Render/Vercel/Netlify) at the
   host.
2. Add the domain in the hosting dashboard.
3. Enable HTTPS.
4. Update `CORS_ORIGINS` and `VITE_API_BASE_URL` to the final domain and rebuild the frontend.

## Final checks

- `https://your-domain/` loads the landing page.
- `https://your-domain/overview` loads the dashboard and was not rewritten to a 404.
- `https://your-domain/api/health` returns `{"status":"ok"}`.
- A route check shows `Mappls` when a key is configured, otherwise `OSRM`.
- The admin refresh rejects requests without the token.
- No `.env` file or API key is committed to Git.

See [mapmyindia.md](mapmyindia.md) for the routing key setup.
