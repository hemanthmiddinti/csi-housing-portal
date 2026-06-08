# CSI Housing Portal

A full-stack monorepo for housing price prediction and market analysis, built as a fullstack interview task.

---

## Architecture Overview

```
csi-housing/
├── ml-api/              # Task 1 — ML Prediction Service (Python 3.12 / FastAPI / scikit-learn)
├── estimator-api/       # App 1 Backend — Property Estimator BFF (Python 3.12 / FastAPI)
├── market-api/          # App 2 Backend — Market Analysis API (Java 21 / Spring Boot 3.4.4)
├── portal/              # Frontend — Unified Portal (Next.js 15 / Tailwind CSS)
├── docker-compose.yml   # Orchestrates all 4 services
├── House Price Dataset.csv
└── Test Data For Prediction.csv
```

### Service Map

| Service | Port | Technology | Purpose |
|---|---|---|---|
| `ml-api` | 8000 | Python 3.12, FastAPI, scikit-learn | Core regression model — train, predict, expose metrics |
| `estimator-api` | 8001 | Python 3.12, FastAPI | BFF for App 1 — proxies to ml-api, stores estimate history |
| `market-api` | 8080 | Java 21, Spring Boot 3.4.4 | BFF for App 2 — aggregate stats, filters, what-if, CSV export |
| `portal` | 3000 | Next.js 15, Tailwind CSS | Unified frontend — App Router, two sub-apps |

### Request Flow

```
Browser (port 3000)
    ├── /app1 → estimator-api (port 8001) → ml-api (port 8000)
    └── /app2 → market-api   (port 8080) → ml-api (port 8000)
```

---

## Prerequisites

| Tool | Version |
|---|---|
| Docker | 24+ |
| Docker Compose | v2 (bundled with Docker Desktop) |

> For local development without Docker, you additionally need Python 3.12+, Java 21, Maven 3.9+, and Node.js 20+.

---

## Running with Docker (recommended)

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd csi-housing
```

### 2. Start all services

```bash
docker compose up --build
```

This will:
- Train the ML model inside the `ml-api` container on first start
- Start all 4 services in dependency order
- `ml-api` starts first (health-checked); `estimator-api` and `market-api` wait for it

### 3. Open the apps

| URL | Description |
|---|---|
| http://localhost:3000 | Portal home page |
| http://localhost:3000/app1 | Property Value Estimator |
| http://localhost:3000/app2 | Market Analysis Dashboard |
| http://localhost:8000/docs | ml-api Swagger / OpenAPI |
| http://localhost:8001/docs | estimator-api Swagger |
| http://localhost:8080/api/stats | market-api — JSON stats |

### 4. Stop

```bash
docker compose down
```

---

## Running Locally (without Docker)

### ml-api

```bash
cd ml-api
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
DATA_PATH="../House Price Dataset.csv" python train.py
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### estimator-api

```bash
cd estimator-api
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
ML_API_URL=http://localhost:8000 uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

### market-api

```bash
cd market-api
ML_API_URL=http://localhost:8000 \
DATA_PATH="../House Price Dataset.csv" \
mvn spring-boot:run
```

### portal

```bash
cd portal
npm install
npm run dev    # http://localhost:3000
```

> The portal reads `NEXT_PUBLIC_ESTIMATOR_API_URL` and `NEXT_PUBLIC_MARKET_API_URL` from `portal/.env.local`.
> Default values point to `http://localhost:8001` and `http://localhost:8080`.

---

## API Reference

### ml-api (port 8000)

#### `GET /health`
Returns `{"status": "ok"}`.

#### `POST /predict`
Accepts a batch of houses and returns predicted prices.

```json
{
  "houses": [
    {
      "square_footage": 1850,
      "bedrooms": 3,
      "bathrooms": 2.0,
      "year_built": 1998,
      "lot_size": 7500,
      "distance_to_city_center": 5.6,
      "school_rating": 8.2
    }
  ]
}
```

Response:
```json
{
  "predictions": [
    { "index": 0, "predicted_price": 264750.50 }
  ]
}
```

#### `GET /model-info`
Returns model coefficients, intercept, and performance metrics (R², MAE, RMSE).

---

### estimator-api (port 8001)

#### `POST /estimate`
Same payload as `/predict` with an optional `label` per house. Stores results in history.

#### `GET /history`
Returns all previous estimates, newest first.

#### `DELETE /history`
Clears the in-memory estimate history.

---

### market-api (port 8080)

| Method | Path | Description |
|---|---|---|
| GET | `/api/stats` | Aggregate statistics (price min/max/avg, sq footage, school rating) |
| GET | `/api/segments` | Breakdown by bedroom count and price bracket |
| GET | `/api/records` | Full dataset with optional filters: `bedrooms`, `minPrice`, `maxPrice`, `minYear`, `maxYear` |
| POST | `/api/whatif` | Send feature values, get a predicted price from the ML model |
| GET | `/api/export/csv` | Download the (optionally filtered) dataset as a CSV file |
| GET | `/api/model-info` | Proxies model metadata from ml-api (cached) |

---

## Portal Structure (Next.js)

```
portal/src/
├── app/
│   ├── layout.tsx          # Root layout with shared NavBar
│   ├── page.tsx            # Home / landing page
│   ├── app1/               # Property Value Estimator
│   │   ├── page.tsx        # Tab controller (Estimate / History / Compare)
│   │   ├── EstimatorForm.tsx    # Input form with client-side validation
│   │   ├── ResultsPanel.tsx     # Prediction table + bar chart
│   │   ├── HistoryPanel.tsx     # Previous estimates table
│   │   └── ComparisonPanel.tsx  # Side-by-side comparison + radar chart
│   └── app2/               # Property Market Analysis
│       ├── page.tsx         # Tab controller (Overview / Data Explorer / What-If)
│       ├── StatsOverview.tsx    # KPI metric cards
│       ├── SegmentsChart.tsx    # Bar + pie charts by segment
│       ├── RecordsTable.tsx     # Sortable/filterable data table (@tanstack/react-table)
│       └── WhatIfTool.tsx       # Slider-based what-if price calculator
├── components/
│   └── NavBar.tsx          # Shared top navigation bar
├── hooks/
│   ├── useEstimatorHistory.ts   # History state management
│   └── useMarketFilters.ts      # Market filter state management
└── lib/
    └── api.ts              # Typed API client for all backend services
```

---

## Model Details

- **Algorithm:** Linear Regression (scikit-learn)
- **Features:** `square_footage`, `bedrooms`, `bathrooms`, `year_built`, `lot_size`, `distance_to_city_center`, `school_rating`
- **Preprocessing:** StandardScaler (fit on training set)
- **Train/test split:** 80/20 with `random_state=42`
- **Metrics exposed:** R², MAE, RMSE via `/model-info`
- **Artifact:** serialized with `joblib` as `ml-api/model.joblib`

---

## Design Decisions

| Decision | Rationale |
|---|---|
| Monorepo | Single GitHub link, one `docker compose up` for the demo |
| Python BFF for App 1 | Keeps ML-adjacent logic in Python; easy to extend with more validation |
| Java Spring Boot for App 2 | Demonstrates polyglot architecture; `@Cacheable` reduces repeated dataset reads |
| Next.js App Router | Server components for initial data, client components for interactive UI |
| `NEXT_PUBLIC_*` env vars | Browser-side fetch — API calls go directly from browser to backend services |
| In-memory history | Sufficient for a demo; can be replaced with a database in production |
