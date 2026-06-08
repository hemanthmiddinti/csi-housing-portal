"use client";

import { useState } from "react";
import { whatIf, WhatIfRequest } from "@/lib/api";

const defaultReq: WhatIfRequest = {
  squareFootage: 1850,
  bedrooms: 3,
  bathrooms: 2,
  yearBuilt: 2000,
  lotSize: 7500,
  distanceToCityCenter: 5,
  schoolRating: 7.5,
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

const fields: { key: keyof WhatIfRequest; label: string; step: string; min: string; max?: string }[] = [
  { key: "squareFootage", label: "Square Footage", step: "50", min: "1" },
  { key: "bedrooms", label: "Bedrooms", step: "1", min: "1" },
  { key: "bathrooms", label: "Bathrooms", step: "0.5", min: "0.5" },
  { key: "yearBuilt", label: "Year Built", step: "1", min: "1800", max: "2100" },
  { key: "lotSize", label: "Lot Size", step: "100", min: "1" },
  { key: "distanceToCityCenter", label: "Distance to City (km)", step: "0.5", min: "0" },
  { key: "schoolRating", label: "School Rating (0–10)", step: "0.1", min: "0", max: "10" },
];

export default function WhatIfTool() {
  const [values, setValues] = useState<WhatIfRequest>(defaultReq);
  const [result, setResult] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(key: keyof WhatIfRequest, raw: string) {
    const val = key === "bedrooms" || key === "yearBuilt" ? parseInt(raw) : parseFloat(raw);
    setValues((prev) => ({ ...prev, [key]: val }));
    setResult(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await whatIf(values);
      setResult(data.predicted_price);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 mb-1">What-If Analysis</h2>
        <p className="text-sm text-slate-500 mb-5">
          Adjust any property attribute to see how it impacts the predicted market price.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(({ key, label, step, min, max }) => (
            <div key={key} className="flex items-center gap-4">
              <label className="w-52 text-sm text-slate-600 shrink-0">{label}</label>
              <input
                type="range"
                step={step}
                min={min}
                max={max ?? (key === "squareFootage" ? "5000" : key === "lotSize" ? "20000" : "100")}
                value={values[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="flex-1 accent-indigo-600"
              />
              <span className="w-16 text-right text-sm font-mono text-slate-800">
                {values[key]}
              </span>
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium rounded-lg py-2.5 text-sm transition-colors"
          >
            {loading ? "Calculating…" : "Calculate Price"}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">{error}</div>
      )}

      {result !== null && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6 text-center">
          <p className="text-sm text-indigo-500 mb-1">Predicted Market Price</p>
          <p className="text-4xl font-bold text-indigo-700">{fmt(result)}</p>
        </div>
      )}
    </div>
  );
}
