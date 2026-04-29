# PWA operations (container app)

## CDN / reverse proxy caching

- **`index.html`**: serve with short TTL or `Cache-Control: no-cache` so users pick up new bootstraps and hashed asset URLs after deploys.
- **`service-worker.js`**: avoid long-lived caching (same rationale as `index.html`); the file name is fixed, so aggressive caching can strand clients on an old worker.
- **Hashed static assets** (JS/CSS from webpack, including federated chunks where applicable): safe to cache with long TTL and fingerprinted filenames.
- **Unhashed Module Federation entrypoints**:
  - **Container** (`dist/remote.js`): same rule as `index.html` — `no-cache` in `public/serve.json` (copied to `dist` for `serve`); **replicate in production CDN** (short TTL or purge on deploy).
  - **MFE apps** (`remoteEntry.js` on each MFE origin): **not** configured in this repo; set cache headers or purges on each MFE’s host so federation updates propagate.
- **`manifest.webmanifest`**: use `Content-Type: application/manifest+json`; moderate caching is usually fine; align with how often you change icons or display metadata.

## Local preview with `serve`

From the container app, after `npm run build`:

```bash
npx serve dist -s
```

`serve.json` is copied into `dist` with the build so `serve` can apply the headers above for manifest, shell HTML, `service-worker.js`, and **`remote.js`**.
