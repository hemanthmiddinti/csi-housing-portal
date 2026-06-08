import Link from "next/link";
import { getMarketStats } from "@/lib/api";

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

async function LiveStats() {
  try {
    const stats = await getMarketStats();
    const price = stats.price as Record<string, number>;
    const items = [
      { label: "Properties in Dataset", value: String(stats.totalRecords) },
      { label: "Average Price", value: fmt(price.avg) },
      { label: "Price Range", value: `${fmt(price.min)} – ${fmt(price.max)}` },
      { label: "Avg School Rating", value: `${Number(stats.avgSchoolRating).toFixed(1)} / 10` },
    ];
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl mt-2">
        {items.map((item) => (
          <div key={item.label} className="bg-white/70 backdrop-blur rounded-xl border border-slate-200 px-5 py-4 text-center shadow-sm">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">{item.label}</p>
            <p className="text-lg font-bold text-slate-800">{item.value}</p>
          </div>
        ))}
      </div>
    );
  } catch {
    return null;
  }
}

export default async function HomePage() {
  return (
    <div className="flex flex-col items-center gap-10 py-10">
      {/* Hero */}
      <div className="text-center max-w-2xl">
        <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full mb-5">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse-dot" />
          ML Model Active — Linear Regression
        </div>
        <h1 className="text-5xl font-bold text-slate-900 leading-tight mb-4">
          Housing Price<br />
          <span className="text-indigo-600">Intelligence Platform</span>
        </h1>
        <p className="text-slate-500 text-lg leading-relaxed">
          Predict property values with machine learning, explore market trends,
          and analyse the dataset interactively — all in one portal.
        </p>
      </div>

      {/* Live stats from API */}
      <LiveStats />

      {/* App cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
        <Link
          href="/app1"
          className="group relative block rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-lg hover:border-indigo-300 transition-all duration-200 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-2xl mb-4">🏠</div>
            <h2 className="text-xl font-bold text-slate-800 group-hover:text-indigo-700 mb-2 transition-colors">
              Property Value Estimator
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed mb-4">
              Input any property details to get an instant ML-powered price prediction.
              Compare multiple properties side-by-side and track your estimate history.
            </p>
            <div className="flex flex-wrap gap-2">
              {["Price Prediction", "History", "Comparison Chart"].map((tag) => (
                <span key={tag} className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Link>

        <Link
          href="/app2"
          className="group relative block rounded-2xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-lg hover:border-violet-300 transition-all duration-200 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-2xl mb-4">📊</div>
            <h2 className="text-xl font-bold text-slate-800 group-hover:text-violet-700 mb-2 transition-colors">
              Market Analysis Dashboard
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed mb-4">
              Explore aggregate market data with interactive charts, filter the full dataset,
              run what-if scenarios, and export results as CSV or PDF.
            </p>
            <div className="flex flex-wrap gap-2">
              {["Market Stats", "Data Explorer", "What-If Tool", "CSV / PDF Export"].map((tag) => (
                <span key={tag} className="text-xs bg-violet-50 text-violet-600 border border-violet-100 px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Link>
      </div>

      {/* Tech stack footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400 mt-2">
        {["Python 3.12 + FastAPI", "scikit-learn Linear Regression", "Java 21 + Spring Boot 3.4.4", "Next.js 15 + Tailwind CSS"].map((t) => (
          <span key={t} className="bg-slate-100 px-3 py-1 rounded-full">{t}</span>
        ))}
      </div>
    </div>
  );
}
