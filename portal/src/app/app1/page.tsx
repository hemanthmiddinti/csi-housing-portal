"use client";

import { useState } from "react";
import { estimate, HouseFeatures, EstimationResult } from "@/lib/api";
import { useEstimatorHistory } from "@/hooks/useEstimatorHistory";
import EstimatorForm from "./EstimatorForm";
import ResultsPanel from "./ResultsPanel";
import HistoryPanel from "./HistoryPanel";
import ComparisonPanel from "./ComparisonPanel";

type Tab = "estimate" | "history" | "compare";

export default function App1Page() {
  const [tab, setTab] = useState<Tab>("estimate");
  const [results, setResults] = useState<EstimationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { history, append, clear } = useEstimatorHistory();

  async function handleSubmit(houses: HouseFeatures[]) {
    setLoading(true);
    setError(null);
    try {
      const data = await estimate(houses);
      setResults(data.results);
      append(data.results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Estimation failed");
    } finally {
      setLoading(false);
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "estimate", label: "Estimate" },
    { id: "history", label: `History (${history.length})` },
    { id: "compare", label: "Compare" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Property Value Estimator</h1>
      <p className="text-slate-500 mb-6 text-sm">Predict property prices using the ML regression model</p>

      <div className="flex gap-2 mb-6 border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t.id
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "estimate" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <EstimatorForm onSubmit={handleSubmit} loading={loading} />
          {error && (
            <div className="lg:col-span-2 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">
              {error}
            </div>
          )}
          {results.length > 0 && <ResultsPanel results={results} />}
        </div>
      )}

      {tab === "history" && (
        <HistoryPanel history={history} onClear={clear} />
      )}

      {tab === "compare" && (
        <ComparisonPanel history={history} />
      )}
    </div>
  );
}
