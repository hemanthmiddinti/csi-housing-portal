"use client";

import { useEffect } from "react";

export default function App2Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App2 Error]", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="text-4xl">⚠️</div>
      <h2 className="text-xl font-semibold text-slate-800">Something went wrong</h2>
      <p className="text-slate-500 text-sm max-w-md">
        The Market Analysis dashboard encountered an unexpected error. Check that the market-api is running.
      </p>
      {error.message && (
        <code className="text-xs bg-slate-100 text-red-600 px-3 py-2 rounded-lg max-w-md break-all">
          {error.message}
        </code>
      )}
      <button
        onClick={reset}
        className="mt-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
