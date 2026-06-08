"use client";

import { useState } from "react";
import { EstimationResult } from "@/lib/api";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface Props {
  history: EstimationResult[];
}

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6"];

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

const featureLabels: Record<string, string> = {
  square_footage: "Sq Ft",
  bedrooms: "Beds",
  bathrooms: "Baths",
  year_built: "Year",
  lot_size: "Lot",
  distance_to_city_center: "Distance",
  school_rating: "School",
};

export default function ComparisonPanel({ history }: Props) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const selectedRecords = history.filter((r) => selected.includes(r.id));

  // Normalise features for radar (0-100 scale relative to dataset ranges)
  const radarKeys = ["square_footage", "bedrooms", "bathrooms", "lot_size", "school_rating"];
  const radarData = radarKeys.map((k) => {
    const entry: Record<string, unknown> = { feature: featureLabels[k] };
    selectedRecords.forEach((r) => {
      const val = r.features[k as keyof typeof r.features] as number;
      entry[r.label] = val;
    });
    return entry;
  });

  return (
    <div className="space-y-6">
      {history.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
          No estimates yet. Run some estimates first.
        </div>
      )}

      {history.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-3">Select up to 4 properties to compare</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {history.map((r) => (
              <button
                key={r.id}
                onClick={() => toggleSelect(r.id)}
                className={`text-left rounded-lg border p-3 text-sm transition-all ${
                  selected.includes(r.id)
                    ? "border-indigo-400 bg-indigo-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="font-medium text-slate-800 truncate">{r.label}</div>
                <div className="text-indigo-600 font-semibold">{fmt(r.predicted_price)}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedRecords.length >= 2 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-4">Side-by-Side Comparison</h2>
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="text-left py-2 px-4 text-slate-500 font-medium">Feature</th>
                  {selectedRecords.map((r, i) => (
                    <th key={r.id} className="text-right py-2 px-4 font-medium" style={{ color: COLORS[i] }}>
                      {r.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-100 bg-indigo-50">
                  <td className="py-2 px-4 font-semibold text-slate-700">Predicted Price</td>
                  {selectedRecords.map((r) => (
                    <td key={r.id} className="py-2 px-4 text-right font-bold text-indigo-700">
                      {fmt(r.predicted_price)}
                    </td>
                  ))}
                </tr>
                {Object.keys(featureLabels).map((k) => (
                  <tr key={k} className="border-t border-slate-50 hover:bg-slate-50">
                    <td className="py-2 px-4 text-slate-600">{featureLabels[k]}</td>
                    {selectedRecords.map((r) => (
                      <td key={r.id} className="py-2 px-4 text-right text-slate-800">
                        {(r.features[k as keyof typeof r.features] as number).toLocaleString()}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-slate-400 mb-2 font-medium uppercase tracking-wide">Feature Radar</p>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="feature" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              {selectedRecords.map((r, i) => (
                <Radar
                  key={r.id}
                  name={r.label}
                  dataKey={r.label}
                  stroke={COLORS[i]}
                  fill={COLORS[i]}
                  fillOpacity={0.2}
                />
              ))}
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
