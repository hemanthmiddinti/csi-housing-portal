"use client";

import { useState, useEffect, useRef } from "react";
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

const fields: {
  key: keyof WhatIfRequest;
  label: string;
  step: number;
  min: number;
  max: number;
  unit?: string;
}[] = [
  { key: "squareFootage",        label: "Square Footage",        step: 50,  min: 500,  max: 5000, unit: "sq ft" },
  { key: "bedrooms",             label: "Bedrooms",              step: 1,   min: 1,    max: 7 },
  { key: "bathrooms",            label: "Bathrooms",             step: 0.5, min: 0.5,  max: 5 },
  { key: "yearBuilt",            label: "Year Built",            step: 1,   min: 1960, max: 2024 },
  { key: "lotSize",              label: "Lot Size",              step: 100, min: 1000, max: 20000, unit: "sq ft" },
  { key: "distanceToCityCenter", label: "Distance to City",      step: 0.5, min: 0,    max: 30, unit: "km" },
  { key: "schoolRating",         label: "School Rating",         step: 0.1, min: 1,    max: 10, unit: "/ 10" },
];

export default function WhatIfTool() {
  const [values, setValues] = useState<WhatIfRequest>(defaultReq);
  const [result, setResult] = useState<number | null>(null);
  const [prevResult, setPrevResult] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await whatIf(values);
        setPrevResult(result);
        setResult(data.predicted_price);
      } catch {
        setError("Could not reach the market API");
      } finally {
        setLoading(false);
      }
    }, 400);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  function handleChange(key: keyof WhatIfRequest, raw: string) {
    const val = key === "bedrooms" || key === "yearBuilt" ? parseInt(raw) : parseFloat(raw);
    setValues((prev) => ({ ...prev, [key]: val }));
  }

  const delta = result !== null && prevResult !== null ? result - prevResult : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-800 mb-1">What-If Analysis</h2>
        <p className="text-sm text-slate-500 mb-6">
          Drag any slider — price updates automatically in real time.
        </p>

        <div className="space-y-5">
          {fields.map(({ key, label, step, min, max, unit }) => (
            <div key={key}>
              <div className="flex justify-between mb-1">
                <label className="text-sm text-slate-600">{label}</label>
                <span className="text-sm font-semibold text-slate-800">
                  {values[key]}{unit ? ` ${unit}` : ""}
                </span>
              </div>
              <input
                type="range"
                step={step}
                min={min}
                max={max}
                value={values[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="w-full accent-indigo-600 h-1.5"
              />
              <div className="flex justify-between text-xs text-slate-300 mt-0.5">
                <span>{min}{unit ? ` ${unit}` : ""}</span>
                <span>{max}{unit ? ` ${unit}` : ""}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* Live price result */}
        <div className={`rounded-xl border p-8 text-center transition-all ${
          loading ? "border-slate-200 bg-slate-50" : "border-indigo-200 bg-indigo-50"
        }`}>
          <p className="text-sm text-indigo-500 mb-2 font-medium">Predicted Market Price</p>
          {result !== null ? (
            <>
              <p className={`text-5xl font-bold transition-all ${loading ? "text-slate-400" : "text-indigo-700"}`}>
                {fmt(result)}
              </p>
              {delta !== null && Math.abs(delta) > 1 && (
                <p className={`text-sm mt-2 font-medium ${delta > 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {delta > 0 ? "▲" : "▼"} {fmt(Math.abs(delta))} from last adjustment
                </p>
              )}
            </>
          ) : (
            <p className="text-slate-400 text-lg">Loading…</p>
          )}
          {loading && <p className="text-xs text-indigo-400 mt-2">Updating…</p>}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">{error}</div>
        )}

        {/* Summary table */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Current Configuration</p>
          <dl className="space-y-1.5">
            {fields.map(({ key, label, unit }) => (
              <div key={key} className="flex justify-between text-sm">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-medium text-slate-800">{values[key]}{unit ? ` ${unit}` : ""}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
