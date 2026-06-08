"use client";

import { useState } from "react";
import StatsOverview from "./StatsOverview";
import SegmentsChart from "./SegmentsChart";
import RecordsTable from "./RecordsTable";
import WhatIfTool from "./WhatIfTool";
import { useMarketFilters } from "@/hooks/useMarketFilters";
import { getExportCsvUrl } from "@/lib/api";

type Tab = "overview" | "records" | "whatif";

export default function App2Page() {
  const [tab, setTab] = useState<Tab>("overview");
  const { filters, setFilter, reset } = useMarketFilters();

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Market Overview" },
    { id: "records", label: "Data Explorer" },
    { id: "whatif", label: "What-If Analysis" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-slate-900">Property Market Analysis</h1>
        <a
          href={getExportCsvUrl(filters)}
          download
          className="text-sm bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Export CSV
        </a>
      </div>
      <p className="text-slate-500 mb-6 text-sm">Aggregate statistics and analysis from the housing dataset</p>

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

      {tab === "overview" && (
        <div className="space-y-6">
          <StatsOverview />
          <SegmentsChart />
        </div>
      )}

      {tab === "records" && (
        <RecordsTable filters={filters} setFilter={setFilter} reset={reset} />
      )}

      {tab === "whatif" && <WhatIfTool />}
    </div>
  );
}
