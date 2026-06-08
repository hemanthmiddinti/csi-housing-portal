"use client";

import { useEffect, useState } from "react";
import { getEstimatorModelInfo } from "@/lib/api";

interface ModelInfo {
  features: string[];
  coefficients: Record<string, number>;
  intercept: number;
  metrics: { r2_score: number; mae: number; rmse: number };
}

export default function ModelInfoCard() {
  const [info, setInfo] = useState<ModelInfo | null>(null);

  useEffect(() => {
    getEstimatorModelInfo().then((d) => setInfo(d as ModelInfo)).catch(() => {});
  }, []);

  if (!info) return null;

  const topFeatures = Object.entries(info.coefficients)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
    .slice(0, 4);

  const maxAbs = Math.max(...topFeatures.map(([, v]) => Math.abs(v)));

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-white rounded-xl border border-indigo-100 p-5 shadow-sm animate-fade-in">
      <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-3">Live Model Metrics</p>
      <div className="grid grid-cols-3 gap-3 mb-4">
        {[
          { label: "R² Score", value: info.metrics.r2_score.toFixed(3) },
          { label: "MAE", value: `$${Number(info.metrics.mae).toLocaleString()}` },
          { label: "RMSE", value: `$${Number(info.metrics.rmse).toLocaleString()}` },
        ].map((m) => (
          <div key={m.label} className="text-center">
            <p className="text-lg font-bold text-slate-800">{m.value}</p>
            <p className="text-xs text-slate-400">{m.label}</p>
          </div>
        ))}
      </div>
      <p className="text-xs font-medium text-slate-500 mb-2">Top Feature Impact</p>
      <div className="space-y-1.5">
        {topFeatures.map(([feat, coef]) => (
          <div key={feat} className="flex items-center gap-2">
            <span className="text-xs text-slate-500 w-36 truncate capitalize">{feat.replace(/_/g, " ")}</span>
            <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${coef >= 0 ? "bg-indigo-500" : "bg-red-400"}`}
                style={{ width: `${(Math.abs(coef) / maxAbs) * 100}%` }}
              />
            </div>
            <span className={`text-xs font-mono w-16 text-right ${coef >= 0 ? "text-indigo-600" : "text-red-500"}`}>
              {coef >= 0 ? "+" : ""}{coef.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
