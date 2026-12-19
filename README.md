# Incident & Service Status Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) DevOps Operations Console for logging service incidents, monitoring live service health, triaging severity, and documenting post-incident resolutions.

Built as part of the **Frigga Cloud Labs — Software Developer Intern Technical Assessment**.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Features & Functionality](#2-features--functionality)
3. [Technologies Used](#3-technologies-used)
4. [Application Architecture](#4-application-architecture)
5. [Setup & Installation Instructions](#5-setup--installation-instructions)
6. [Instructions to Run the Application](#6-instructions-to-run-the-application)
7. [Screenshots & Demonstration](#7-screenshots--demonstration)
8. [Testing & Verification](#8-testing--verification)
9. [AI Development Experience (Code0)](#9-ai-development-experience-code0)
10. [Specific Tasks Completed with Code0](#10-specific-tasks-completed-with-code0)
11. [Known Limitations](#11-known-limitations)

---

## 1. Project Overview

Small engineering and DevOps teams often track service disruptions across scattered chat messages or ad-hoc notes, making it difficult to answer:
- Which services are currently healthy, degraded, or experiencing a critical outage?
- Which incidents are `Open` vs. `Investigating` vs. `Resolved`?
- What root cause and remediation steps resolved a past outage?

**Incident & Service Status Tracker** provides a unified operations console with a persistent MongoDB backend, validated REST API, and dark-mode React telemetry interface where engineers can dispatch incidents, filter by service/severity/status, and enforce resolution documentation before closing an incident.

---

## 2. Features & Functionality

### Core Workflows
- **Live System Status Indicator:** Header telemetry pill automatically reflects global system health (`ALL SYSTEMS OPERATIONAL`, `N ACTIVE INCIDENTS`, or `CRITICAL OUTAGE`) based on active incidents.
- **Service Health Matrix:** Live status tiles for 6 core services (`Auth`, `API Gateway`, `Database`, `Frontend`, `Notifications`, `Other`) showing `Operational`, `Degraded`, or `Major Outage`. Clicking any service tile filters the incident stream to that service.
- **Interactive Telemetry KPI Strip:** Live aggregated counts (`All Logged`, `Open`, `Investigating`, `Critical`, `Resolved`) powered by MongoDB `$group` aggregation, with a resolution-rate progress bar and click-to-filter support.
- **Incident Reporting (`Dispatch` Panel):** Validated creation form with severity selector pills (`Low`, `Medium`, `High`, `Critical`), service selection, and live character counters (`title`: 3–120 chars, `description`: 10–1000 chars).
- **Search & Multi-Criteria Filtering:** Filter incidents by `status`, `severity`, `service`, and case-insensitive keyword search across `title` and `description`.
- **Status Lifecycle & Resolution Enforcement:**
  - Transition incidents across `Open` → `Investigating` → `Resolved`.
  - One-click **Investigate** and **Resolve** actions on incident cards.
  - Enforces non-empty `resolutionNotes` (both client-side and server/Mongoose-side) whenever marking an incident as `Resolved`, and automatically manages `resolvedAt` timestamps (sets on resolve, clears if reopened).
- **Edit & Delete with Confirmation:** Update incident metadata in a keyboard-accessible modal (`Esc` to close) or delete records with confirmation.
- **Consistent Validation & Error Handling:** Centralized Express error handler returning structured JSON errors (`400` for validation / invalid `ObjectId`, `404` for missing records, `500` fallback) and graceful UI error banners/inline alerts.

---

## 3. Technologies Used

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Database** | MongoDB (Atlas) & Mongoose `^8.9.5` | Document persistence, schema validation, indexes, aggregation |
| **Backend** | Node.js & Express.js `^4.21.2` | RESTful API routing, controllers, centralized error handling |
| **Middleware & Config** | `cors ^2.8.5`, `dotenv ^16.4.7` | Cross-origin requests and environment configuration |
| **Frontend** | React `^19.3.1` & Vite `^8.4.3` | Component-based SPA UI, state management, Fetch API client |
| **Testing** | Node.js built-in `node:test` & `node:assert` | Automated API & MongoDB integration tests |
| **AI Assistant** | Frigga **Code0** (`frigga.code0`) | AI-assisted schema, controller, and UI component development in VS Code |

---

## 4. Application Architecture

### High-Level Data Flow

```text
┌──────────────────────────────────────────────────────────┐
│                 React Frontend (Vite SPA)                │
│  App.jsx ──► ServiceHealthStrip / SummaryCards           │
│          ──► IncidentForm / FilterBar / IncidentList     │
│          ──► IncidentModal                               │
│                          │                               │
│               src/services/api.js (Fetch)                │
└──────────────────────────┼───────────────────────────────┘
                           │ HTTP / JSON (REST)
                           ▼
┌──────────────────────────────────────────────────────────┐
│                Express.js REST API (server.js)           │
│  cors() ─► express.json() ─► /api/health                 │
│                           ─► /api/incidents/*            │
│                                  │                       │
│     validateObjectId ──► incidentController.js           │
│                                  │                       │
│                          errorHandler.js                 │
└──────────────────────────┼───────────────────────────────┘
                           │ Mongoose ODM
                           ▼
┌──────────────────────────────────────────────────────────┐
│                MongoDB (incidents collection)            │
│   Schema validation + pre("validate") + Indexes          │
└──────────────────────────────────────────────────────────┘
```

### Project Folder Structure

```text
incident-status-tracker/
├── server/
│   ├── config/
│   │   └── db.js                      # MongoDB connection setup
│   ├── controllers/
│   │   └── incidentController.js      # CRUD, filtering, summary aggregation, status rules
│   ├── middleware/
│   │   ├── errorHandler.js            # Centralized ValidationError/CastError/500 JSON formatter
│   │   └── validateRequest.js         # ObjectId guard on :id routes
│   ├── models/
│   │   └── Incident.js                # Mongoose schema, indexes & resolutionNotes validation
│   ├── routes/
│   │   └── incidentRoutes.js          # /api/incidents route bindings (/summary before /:id)
│   ├── tests/
│   │   └── incidentApi.test.js        # Automated API & DB integration test suite
│   ├── .env.example                   # Environment template (PORT, MONGO_URI)
│   ├── package.json
│   └── server.js                      # Express entrypoint + /api/health
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FilterBar.jsx          # Status, severity, service filters & keyword search
│   │   │   ├── IncidentForm.jsx       # Create incident form with inline validation
│   │   │   ├── IncidentList.jsx       # Incident feed cards + quick Investigate/Resolve/Delete
│   │   │   ├── IncidentModal.jsx      # Edit & resolve dialog with Esc support
│   │   │   ├── ServiceHealthStrip.jsx # 6-service live operational status tiles
│   │   │   └── SummaryCards.jsx       # Segmented KPI telemetry strip + resolution bar
│   │   ├── services/
│   │   │   └── api.js                 # Centralized API client & error normalization
│   │   ├── App.jsx                    # Top-level state, data syncing, workspace layout
│   │   ├── App.css                    # Ops console styling & status tokens
│   │   ├── index.css                  # Base dark theme variables & typography
│   │   └── main.jsx
│   ├── .env.example                   # Optional VITE_API_URL override
│   ├── index.html                     # Google Fonts & document metadata
│   ├── package.json
│   └── vite.config.js
├── screenshots/
│   ├── dashboard.png
│   ├── filtering.png
│   └── resolve-modal.png
├── .gitignore
└── README.md
```

### REST API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | API health and MongoDB connection state | `200` |
| `GET` | `/api/incidents` | List incidents (optional `?status=&severity=&service=&search=`) | `200` |
| `GET` | `/api/incidents/summary` | Aggregated counts (`total`, `open`, `investigating`, `resolved`, `critical`) | `200` |
| `GET` | `/api/incidents/:id` | Fetch a single incident by ID | `200`, `400`, `404` |
| `POST` | `/api/incidents` | Create a new incident | `201`, `400` |
| `PATCH` | `/api/incidents/:id` | Update fields / transition status (requires `resolutionNotes` for `Resolved`) | `200`, `400`, `404` |
| `DELETE` | `/api/incidents/:id` | Delete an incident | `200`, `400`, `404` |

### Data Model (`Incident`)
- `title` (`String`, required, trimmed, 3–120 chars)
- `description` (`String`, required, trimmed, 10–1000 chars)
- `service` (`String`, required, enum: `Auth`, `API Gateway`, `Database`, `Frontend`, `Notifications`, `Other`)
- `severity` (`String`, required, enum: `Low`, `Medium`, `High`, `Critical`, default: `Medium`)
- `status` (`String`, required, enum: `Open`, `Investigating`, `Resolved`, default: `Open`)
- `resolutionNotes` (`String`, trimmed, required non-empty when `status === "Resolved"`)
- `resolvedAt` (`Date`, auto-set when resolved, cleared to `null` if reopened)
- `createdAt`, `updatedAt` (`Date`, managed by Mongoose `timestamps: true`)

---

## 5. Setup & Installation Instructions

### Prerequisites
- **Node.js** `v18+` (developed and tested on Node `v24.19.0`) and **npm**
- **MongoDB** instance (local `mongod` or a free **MongoDB Atlas** cluster)

### 1. Clone the Repository
```bash
git clone https://github.com/AkashJ28/incident-status-tracker.git
cd incident-status-tracker
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` and set your MongoDB connection string:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/incident_tracker?retryWrites=true&w=majority
```
*(Or `mongodb://127.0.0.1:27017/incident_tracker` if running MongoDB locally.)*

### 3. Frontend Setup
Open a second terminal from the repository root:
```bash
cd client
npm install
```
*(Optional)* Copy `client/.env.example` to `client/.env` if your backend runs on a non-default URL:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. Instructions to Run the Application

### Development Mode (Two Terminals)
1. **Start the Backend Server** (from `server/`):
   ```bash
   npm run dev
   ```
   Verify API health at `http://localhost:5000/api/health`.

2. **Start the Frontend Dev Server** (from `client/`):
   ```bash
   npm run dev
   ```
   Open **`http://localhost:5173/`** in your browser.

### Production Build & Start
- **Build Frontend** (from `client/`):
  ```bash
  npm run build
  ```
- **Run Backend** (from `server/`):
  ```bash
  npm start
  ```

---

## 7. Screenshots & Demonstration

### 1. Incident Console Dashboard (Service Matrix, Telemetry KPIs, Dispatch & Live Stream)
![Incident Console Dashboard](screenshots/dashboard.png)

### 2. Multi-Criteria Filtering & Search Workflow
![Filtering by Status, Severity, and Service](screenshots/filtering.png)

### 3. Resolved Incidents & Documented Resolution Notes
![Resolved Incidents View](screenshots/resolve-modal.png)

---

## 8. Testing & Verification

### Automated Backend & Database Tests
Run the integration suite from `server/` (uses Node's built-in `node:test` runner against MongoDB):
```bash
cd server
npm test
```

**Verified Test Cases (`server/tests/incidentApi.test.js` — 4/4 passing):**
1. `GET /api/health` returns `200` with `{ status: "ok", db: "connected" }`.
2. `POST /api/incidents` rejects invalid/short payloads with `400` and structured `errors[]`.
3. Full incident lifecycle (`POST` create → `GET` by ID → `GET` filter & keyword search → `GET /summary` aggregation → `PATCH` resolving without `resolutionNotes` rejected with `400` → `PATCH` resolving with `resolutionNotes` returns `200` and sets `resolvedAt` → `DELETE` removes record → subsequent `GET` returns `404`).
4. Invalid MongoDB `ObjectId` returns `400`, and valid non-existent `ObjectId` returns `404`.

### Frontend Build & End-to-End Verification
- Verified clean Vite production bundling (`npm run build` inside `client/`, 24 modules compiled).
- Verified live browser workflows: creating incidents, filtering by service/status/severity/keyword, one-click `Investigate` transition, resolving with mandatory notes, deleting with confirmation, and persistence across page refreshes.

---

## 9. AI Development Experience (Code0)

The **Code0 VS Code extension (`frigga.code0`)** was used directly inside VS Code as a scoped pair-programming assistant across core model, controller, and React component tasks.

**How Code0 fit into the workflow:**
- Rather than generating the entire project blindly, a detailed architecture specification, API contract, and phase checklist were authored first so Code0 worked from explicit, well-scoped requirements.
- Code0 accelerated boilerplate-heavy parts—Mongoose schema definitions, MongoDB `$group` aggregation pipelines, field-whitelisting helpers, and accessible React form validation.
- Every file produced by Code0 was manually reviewed line-by-line, hardened for edge cases (such as null-safe trimming, query type checks, and WSL/Vite dev behavior), and verified against live MongoDB Atlas via automated integration tests and browser testing.

---

## 10. Specific Tasks Completed with Code0

### Task 1: Mongoose Schema & Resolution Invariants (`server/models/Incident.js`)
- **Area:** Database Modeling & Validation
- **How Code0 helped:** Generated the `incidentSchema` with field enums (`service`, `severity`, `status`), string length bounds, `timestamps: true`, composite query indexes, and a `pre("validate")` hook enforcing non-empty `resolutionNotes` when `status === "Resolved"` while managing `resolvedAt`.
- **What was independently verified:** Checked every enum and length constraint against the specification, added a defensive `(this.resolutionNotes || "").trim()` guard to prevent `TypeError` if `null` is supplied on `POST`, validated syntax with `node -c`, and tested schema rejection/acceptance against MongoDB Atlas.
- **Final outcome:** Reliable data-layer schema enforcing incident lifecycle rules consistently across create and update flows.

### Task 2: Express REST Controller & Aggregation (`server/controllers/incidentController.js`)
- **Area:** Backend API Creation & Business Logic
- **How Code0 helped:** Implemented all six controller handlers (`getIncidents`, `getIncidentSummary`, `getIncidentById`, `createIncident`, `updateIncident`, `deleteIncident`), including escaped regex keyword search, field whitelisting (`getIncidentFields`), and MongoDB aggregation for dashboard KPI counts.
- **What was independently verified:** Audited mass-assignment protection, added a default `body = {}` parameter guard and `typeof search === "string"` check to prevent crashes on malformed query arrays, and ran full end-to-end integration tests (`npm test`) covering `200`, `201`, `400`, and `404` responses.
- **Final outcome:** Clean, predictable REST controller integrated with centralized error-handling middleware.

### Task 3: Multi-Criteria Filter & Search Bar (`client/src/components/FilterBar.jsx`)
- **Area:** Frontend Component Development
- **How Code0 helped:** Built the controlled `FilterBar` component with dropdowns for `status`, `severity`, `service`, a `search` input, and filter reset handling with proper accessibility labels.
- **What was independently verified:** Verified controlled state updates and query-parameter synchronization with `GET /api/incidents`, then refined its markup and styling to fit the responsive dark Ops Console filter toolbar with an inline search icon and conditional `Reset` action.
- **Final outcome:** Fast, intuitive filtering bar seamlessly connected to backend queries.

### Task 4: Incident Reporting Form & Client Validation (`client/src/components/IncidentForm.jsx`)
- **Area:** Frontend Form Validation & Error Handling
- **How Code0 helped:** Created the controlled `IncidentForm` with client-side validation matching backend rules (3–120 char title, 10–1000 char description, required service/severity), `aria-invalid` / `role="alert"` inline errors, and a disabled submitting state.
- **What was independently verified:** Tested empty, under-length, and valid form submissions in the browser as well as server-side validation error propagation; upgraded the severity `<select>` into interactive severity selector pills and added live monospace character counters.
- **Final outcome:** Accessible, responsive incident dispatch panel with instant feedback before and during API submission.

---

## 11. Known Limitations

- **Single-Workspace Scope (No Authentication/RBAC):** The application intentionally omits login and user accounts to keep the assessment MVP focused; any visitor with access can create, update, or delete incidents.
- **Polling Instead of Real-Time Push:** Dashboard data refreshes on user actions and filter changes rather than via WebSockets or Server-Sent Events.
- **Search Scalability:** Keyword search uses case-insensitive regex matching (`$regex`), which works well for small-to-medium collections; for larger datasets, a MongoDB Atlas Search or `$text` index with pagination (`limit`/`skip`) should be added.
- **No Pagination:** `GET /api/incidents` returns all matching incidents sorted by `createdAt: -1`, assuming an active team log rather than thousands of archived records.
