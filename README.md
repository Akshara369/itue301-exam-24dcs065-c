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

## Backend setup

From the repository root, copy `.env.example` to `backend/.env`, replace
`JWT_SECRET` with a long random value, and set `MONGO_URI` to your MongoDB
connection string. In PowerShell:

```powershell
Copy-Item .env.example backend/.env
cd backend
npm install
npm start
```

The API listens on `http://localhost:5000`. The doctor list is public; the
remaining endpoints use Bearer JWT authentication and the role rules shown.
The registration endpoint always creates patients. Create a doctor login
directly in MongoDB with `role: "doctor"`; doctor profile data is stored in the
separate `Doctor` collection.

Seed or verify the three sample doctor profiles (including one unavailable
doctor) with:

```powershell
cd backend
npm run seed
```

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Public; always creates a patient |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/doctors` | Public |
| PATCH | `/api/v1/doctors/:id` | Doctor |
| POST | `/api/v1/appointments` | Patient |
| GET | `/api/v1/appointments/my` | Patient |
| PATCH | `/api/v1/appointments/:id/cancel` | Owner |
| PATCH | `/api/v1/appointments/:id/status` | Doctor |

### Richardson Maturity Model

Level 2: resources have URI-addressable endpoints and HTTP methods express actions.
The API uses JSON and meaningful HTTP status codes, but has no hypermedia controls to reach Level 3.

### Database error response evidence

Registering an email address that already exists returns HTTP 409 rather than
exposing the raw MongoDB error:

```json
{
  "success": false,
  "message": "email already exists."
}
```

Mongoose validation errors return HTTP 400 with a `message` and an `errors`
array containing the individual validation messages.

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