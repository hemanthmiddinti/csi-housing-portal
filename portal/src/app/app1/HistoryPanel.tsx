"use client";

import { EstimationResult } from "@/lib/api";

interface Props {
  history: EstimationResult[];
  onClear: () => void;
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function HistoryPanel({ history, onClear }: Props) {
  if (history.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
        No estimates yet. Use the Estimate tab to get started.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <h2 className="font-semibold text-slate-800">Estimate History</h2>
        <button
          onClick={onClear}
          className="text-xs text-red-500 hover:text-red-700 font-medium"
        >
          Clear All
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left py-2 px-4 text-slate-500 font-medium">Label</th>
              <th className="text-right py-2 px-4 text-slate-500 font-medium">Price</th>
              <th className="text-right py-2 px-4 text-slate-500 font-medium">Sq Ft</th>
              <th className="text-right py-2 px-4 text-slate-500 font-medium">Beds</th>
              <th className="text-right py-2 px-4 text-slate-500 font-medium">School</th>
              <th className="text-right py-2 px-4 text-slate-500 font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {history.map((r) => (
              <tr key={r.id} className="border-t border-slate-50 hover:bg-slate-50">
                <td className="py-2 px-4 font-medium text-slate-800">{r.label}</td>
                <td className="py-2 px-4 text-right text-indigo-600 font-semibold">{fmt(r.predicted_price)}</td>
                <td className="py-2 px-4 text-right text-slate-600">{r.features.square_footage.toLocaleString()}</td>
                <td className="py-2 px-4 text-right text-slate-600">{r.features.bedrooms}</td>
                <td className="py-2 px-4 text-right text-slate-600">{r.features.school_rating}</td>
                <td className="py-2 px-4 text-right text-slate-400 text-xs">
                  {new Date(r.timestamp).toLocaleTimeString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
