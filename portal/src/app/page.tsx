import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-slate-900 mb-3">CSI Housing Portal</h1>
        <p className="text-slate-500 text-lg">Powered by a machine learning regression model</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mt-4">
        <Link
          href="/app1"
          className="group block rounded-xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all"
        >
          <div className="text-3xl mb-3">🏠</div>
          <h2 className="text-xl font-semibold text-slate-800 group-hover:text-indigo-600 mb-2">
            Property Value Estimator
          </h2>
          <p className="text-slate-500 text-sm">
            Input property details to get an instant price prediction. Compare properties side-by-side and track your history.
          </p>
        </Link>

        <Link
          href="/app2"
          className="group block rounded-xl border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all"
        >
          <div className="text-3xl mb-3">📊</div>
          <h2 className="text-xl font-semibold text-slate-800 group-hover:text-indigo-600 mb-2">
            Market Analysis
          </h2>
          <p className="text-slate-500 text-sm">
            Explore aggregate housing market data, run what-if analyses, and export filtered datasets.
          </p>
        </Link>
      </div>
    </div>
  );
}
