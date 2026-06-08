"use client";

import { useEffect, useState } from "react";
import { getMarketStats } from "@/lib/api";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function StatsOverview() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMarketStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">{error}</div>
  );

  if (!stats) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse h-24" />
      ))}
    </div>
  );

  const price = stats.price as Record<string, number>;

  const cards = [
    { label: "Total Properties", value: String(stats.totalRecords) },
    { label: "Avg Price", value: fmt(price.avg) },
    { label: "Min Price", value: fmt(price.min) },
    { label: "Max Price", value: fmt(price.max) },
    { label: "Avg Bedrooms", value: Number((stats.avgBedrooms as number)).toFixed(1) },
    { label: "Avg School Rating", value: Number((stats.avgSchoolRating as number)).toFixed(1) + " / 10" },
    { label: "Avg Sq Footage", value: ((stats.squareFootage as Record<string, number>).avg).toLocaleString() + " sq ft" },
  ];

  return (
    <div>
      <h2 className="font-semibold text-slate-700 mb-3">Dataset Overview</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">{c.label}</p>
            <p className="text-xl font-bold text-slate-800">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
