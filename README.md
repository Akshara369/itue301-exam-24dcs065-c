# MediSlot

MediSlot is a clinic appointment booking frontend built with React and Vite.

## Frontend setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` to the Express API base URL (for example,
`http://localhost:5000/api/v1`). The protected pages require a valid patient or
doctor login from the backend.

## Task 2: lazy loading and performance evidence

`DoctorPanel` is imported with `React.lazy` and rendered inside `Suspense`. It is
only requested after a doctor opens `/doctor`.

The two builds below use the same source and Vite configuration; the baseline
build uses a static `DoctorPanel` import, while the lazy build uses the route
split. Sizes are the Vite production output (raw and gzip).

| Build | Main JS bundle | Main JS gzip | DoctorPanel chunk |
| --- | ---: | ---: | ---: |
| Before lazy loading (eager import) | 197.79 kB | 64.40 kB | Included in main bundle |
| After lazy loading | 198.52 kB | 64.81 kB | 0.66 kB (0.35 kB gzip) |

The lazy entry is 0.73 kB larger due to dynamic-import loading code, but the
DoctorPanel code is split into its own chunk and deferred until that route opens.

Network verification used Chromium network throttling equivalent to Slow 3G
(400 ms latency, 50,000 bytes/second down and up). No `DoctorPanel` chunk request
occurred on `/`; opening `/doctor` requested
`assets/DoctorPanel-DRUsDJ-G.js`. The separate chunk is listed by `npm run build`.

For the submission report, capture the terminal output of `npm run build` and
the browser DevTools Network tab with Slow 3G enabled while opening `/doctor`.