"use client";

import { useEffect, useState } from "react";
import { getMarketSegments } from "@/lib/api";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ef4444"];

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function SegmentsChart() {
  const [segments, setSegments] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMarketSegments()
      .then(setSegments)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">{error}</div>
  );
  if (!segments) return <div className="bg-white rounded-xl border border-slate-200 p-8 animate-pulse h-64" />;

  const byBedrooms = segments.byBedrooms as Record<string, { count: number; avgPrice: number }>;
  const bedroomData = Object.entries(byBedrooms).map(([k, v]) => ({
    name: k,
    avgPrice: v.avgPrice,
    count: v.count,
  }));

  const priceBrackets = segments.byPriceBracket as Record<string, number>;
  const pieData = Object.entries(priceBrackets).map(([name, value]) => ({ name, value }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-700 mb-4">Avg Price by Bedroom Count</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={bedroomData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => fmt(Number(v))} />
            <Bar dataKey="avgPrice" name="Avg Price" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-semibold text-slate-700 mb-4">Distribution by Price Bracket</h2>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
              {pieData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
