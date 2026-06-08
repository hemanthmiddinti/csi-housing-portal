"use client";

import { useState } from "react";
import StatsOverview from "./StatsOverview";
import SegmentsChart from "./SegmentsChart";
import RecordsTable from "./RecordsTable";
import WhatIfTool from "./WhatIfTool";
import PrintReport from "./PrintReport";
import { useMarketFilters } from "@/hooks/useMarketFilters";
import { useToast } from "@/components/Toast";
import { getExportCsvUrl } from "@/lib/api";

type Tab = "overview" | "records" | "whatif";

export default function App2Page() {
  const [tab, setTab] = useState<Tab>("overview");
  const { filters, setFilter, reset } = useMarketFilters();
  const { toast } = useToast();

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Market Overview" },
    { id: "records", label: "Data Explorer" },
    { id: "whatif", label: "What-If Analysis" },
  ];

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-bold text-slate-900">Property Market Analysis</h1>
        <div className="flex gap-2 no-print">
          <PrintReport />
          <a
            href={getExportCsvUrl(filters)}
            download
            onClick={() => toast("CSV download started", "success")}
            className="text-sm bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Export CSV
          </a>
        </div>
      </div>
      <p className="text-slate-500 mb-6 text-sm">Aggregate statistics and analysis from the housing dataset</p>

      <div className="flex gap-2 mb-6 border-b border-slate-200 no-print">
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
        <div className="space-y-6 animate-fade-in print-page">
          <StatsOverview />
          <SegmentsChart />
        </div>
      )}

      {tab === "records" && (
        <div className="animate-fade-in">
          <RecordsTable filters={filters} setFilter={setFilter} reset={reset} />
        </div>
      )}

      {tab === "whatif" && (
        <div className="animate-fade-in">
          <WhatIfTool />
        </div>
      )}
    </div>
  );
}
