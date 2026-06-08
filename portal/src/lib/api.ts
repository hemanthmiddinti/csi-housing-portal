const ESTIMATOR_API = process.env.NEXT_PUBLIC_ESTIMATOR_API_URL || "http://localhost:8001";
const MARKET_API = process.env.NEXT_PUBLIC_MARKET_API_URL || "http://localhost:8080";

export interface HouseFeatures {
  square_footage: number;
  bedrooms: number;
  bathrooms: number;
  year_built: number;
  lot_size: number;
  distance_to_city_center: number;
  school_rating: number;
  label?: string;
}

export interface EstimationResult {
  id: string;
  timestamp: string;
  label: string;
  features: Omit<HouseFeatures, "label">;
  predicted_price: number;
}

export interface WhatIfRequest {
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.json();
}

// Estimator API
export async function estimate(houses: HouseFeatures[]): Promise<{ results: EstimationResult[] }> {
  return apiFetch(`${ESTIMATOR_API}/estimate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ houses }),
  });
}

export async function getHistory(): Promise<{ history: EstimationResult[] }> {
  return apiFetch(`${ESTIMATOR_API}/history`);
}

export async function clearHistory(): Promise<void> {
  await apiFetch(`${ESTIMATOR_API}/history`, { method: "DELETE" });
}

export async function getEstimatorModelInfo() {
  return apiFetch(`${ESTIMATOR_API}/model-info`);
}

// Market API
export async function getMarketStats() {
  return apiFetch<Record<string, unknown>>(`${MARKET_API}/api/stats`);
}

export async function getMarketSegments() {
  return apiFetch<Record<string, unknown>>(`${MARKET_API}/api/segments`);
}

export interface RecordFilter {
  bedrooms?: number;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
}

export async function getRecords(filters?: RecordFilter) {
  const params = new URLSearchParams();
  if (filters?.bedrooms) params.set("bedrooms", String(filters.bedrooms));
  if (filters?.minPrice) params.set("minPrice", String(filters.minPrice));
  if (filters?.maxPrice) params.set("maxPrice", String(filters.maxPrice));
  if (filters?.minYear) params.set("minYear", String(filters.minYear));
  if (filters?.maxYear) params.set("maxYear", String(filters.maxYear));
  const qs = params.toString();
  return apiFetch<unknown[]>(`${MARKET_API}/api/records${qs ? `?${qs}` : ""}`);
}

export async function whatIf(req: WhatIfRequest): Promise<{ predicted_price: number }> {
  return apiFetch(`${MARKET_API}/api/whatif`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
}

function buildFilterParams(filters?: RecordFilter): string {
  const params = new URLSearchParams();
  if (filters?.bedrooms) params.set("bedrooms", String(filters.bedrooms));
  if (filters?.minPrice) params.set("minPrice", String(filters.minPrice));
  if (filters?.maxPrice) params.set("maxPrice", String(filters.maxPrice));
  if (filters?.minYear) params.set("minYear", String(filters.minYear));
  if (filters?.maxYear) params.set("maxYear", String(filters.maxYear));
  return params.toString();
}

export function getExportCsvUrl(filters?: RecordFilter): string {
  const qs = buildFilterParams(filters);
  return `${MARKET_API}/api/export/csv${qs ? `?${qs}` : ""}`;
}

export function getExportPdfUrl(filters?: RecordFilter): string {
  const qs = buildFilterParams(filters);
  return `${MARKET_API}/api/export/pdf${qs ? `?${qs}` : ""}`;
}
