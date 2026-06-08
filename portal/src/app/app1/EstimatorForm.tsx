"use client";

import { useState } from "react";
import { HouseFeatures } from "@/lib/api";

interface Props {
  onSubmit: (houses: HouseFeatures[]) => void;
  loading: boolean;
}

const defaultValues: HouseFeatures = {
  square_footage: 1850,
  bedrooms: 3,
  bathrooms: 2,
  year_built: 2000,
  lot_size: 7500,
  distance_to_city_center: 5,
  school_rating: 7.5,
  label: "",
};

type Errors = Partial<Record<keyof HouseFeatures, string>>;

function validate(v: HouseFeatures): Errors {
  const errs: Errors = {};
  if (v.square_footage <= 0) errs.square_footage = "Must be > 0";
  if (v.bedrooms < 1) errs.bedrooms = "At least 1 bedroom";
  if (v.bathrooms <= 0) errs.bathrooms = "Must be > 0";
  if (v.year_built < 1800 || v.year_built > 2100) errs.year_built = "Year between 1800–2100";
  if (v.lot_size <= 0) errs.lot_size = "Must be > 0";
  if (v.distance_to_city_center < 0) errs.distance_to_city_center = "Cannot be negative";
  if (v.school_rating < 0 || v.school_rating > 10) errs.school_rating = "Rating 0–10";
  return errs;
}

const fields: { key: keyof HouseFeatures; label: string; step?: string; min?: string; max?: string }[] = [
  { key: "square_footage", label: "Square Footage (sq ft)", step: "1", min: "1" },
  { key: "bedrooms", label: "Bedrooms", step: "1", min: "1" },
  { key: "bathrooms", label: "Bathrooms", step: "0.5", min: "0.5" },
  { key: "year_built", label: "Year Built", step: "1", min: "1800", max: "2100" },
  { key: "lot_size", label: "Lot Size (sq ft)", step: "1", min: "1" },
  { key: "distance_to_city_center", label: "Distance to City Center (km)", step: "0.1", min: "0" },
  { key: "school_rating", label: "School Rating (0–10)", step: "0.1", min: "0", max: "10" },
];

export default function EstimatorForm({ onSubmit, loading }: Props) {
  const [values, setValues] = useState<HouseFeatures>(defaultValues);
  const [errors, setErrors] = useState<Errors>({});

  function handleChange(key: keyof HouseFeatures, raw: string) {
    const val = key === "label" ? raw : key === "bedrooms" || key === "year_built" ? parseInt(raw) : parseFloat(raw);
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSubmit([values]);
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 className="font-semibold text-slate-800 mb-4">Property Details</h2>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Label (optional)</label>
          <input
            type="text"
            value={values.label ?? ""}
            onChange={(e) => handleChange("label", e.target.value)}
            placeholder="e.g. My Dream Home"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        {fields.map(({ key, label, step, min, max }) => (
          <div key={key}>
            <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
            <input
              type="number"
              step={step}
              min={min}
              max={max}
              value={values[key] as number}
              onChange={(e) => handleChange(key, e.target.value)}
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 ${
                errors[key] ? "border-red-400 bg-red-50" : "border-slate-300"
              }`}
            />
            {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium rounded-lg py-2.5 text-sm transition-colors"
        >
          {loading ? "Estimating…" : "Get Price Estimate"}
        </button>
      </form>
    </div>
  );
}
