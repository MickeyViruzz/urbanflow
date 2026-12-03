# Mappls (MapmyIndia) routing

UrbanFlow uses **Mappls routing** as its primary route provider because it has stronger India
coverage than the public OSRM demo server. If a Mappls key is missing or the request fails, the
route check automatically falls back to OSRM. The UI shows which provider produced the route.

## 1. Get a Mappls key

1. Open the Mappls developer console: [auth.mappls.com/console](https://auth.mappls.com/console/).
2. Sign in or create a developer account.
3. Create an application/project.
4. Enable the **Routing / Route Advanced** REST API for that application.
5. Copy the REST API key (also called the static key or access token).
6. Keep the key on the server. Do not put it in the React app or commit it.

Mappls offers a free developer tier with request limits. Confirm the current quota and pricing in
the console before using it for anything beyond evaluation.

## 2. Configure the backend

Add the key to `backend/.env`:

```dotenv
MAPMYINDIA_API_KEY=your-key-here
MAPMYINDIA_BASE_URL=https://route.mappls.com
```

Restart the API after changing `.env`:

```bash
make dev
```

On Render, add `MAPMYINDIA_API_KEY` in the service's environment settings (the blueprint exposes it
as a secret with `sync: false`).

## 3. How UrbanFlow calls it

The backend requests driving routes with GeoJSON geometry and up to two alternatives:

```text
GET https://route.mappls.com/route/direction/route_adv/driving/{lon},{lat};{lon},{lat}
    ?steps=false
    &alternatives=2
    &geometries=geojson
    &overview=full
    &access_token=...
```

The response is parsed into the same internal `RouteOption` shape used by OSRM, so corridor
matching, alternative selection and the map work identically with either provider.

## 4. Verify it is active

Run a route check from the UI or with curl:

```bash
curl -X POST http://localhost:8000/api/route/check \
  -H "Content-Type: application/json" \
  -d '{"origin":"Bandra West","destination":"Andheri West"}'
```

In the response, look at `context`:

```json
{
  "routing_provider": "mappls",
  "routing_engine": "Mappls (MapmyIndia)",
  "routing_fallback": false
}
```

If Mappls fails and OSRM succeeds:

```json
{
  "routing_provider": "osrm",
  "routing_fallback": true,
  "routing_fallback_reason": "Mappls routing request failed (HTTP 403)"
}
```

The key is never returned to the browser and is not written to logs.

## 5. Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `401` / `403` | Key is wrong, the Routing API is not enabled, or the key is restricted to other domains/IPs |
| `NoRoute` | Coordinates are outside the drivable network or the locations are too close |
| No alternatives | Mappls does not guarantee alternatives; UrbanFlow only shows one when it is returned |
| Always OSRM | `MAPMYINDIA_API_KEY` is empty or the API was not restarted after editing `.env` |

## 6. Security notes

- Use a server-side key only.
- Restrict the key in the Mappls console where possible.
- Rotate the key if it is ever exposed.
- Mappls terms and quotas apply to your account.
