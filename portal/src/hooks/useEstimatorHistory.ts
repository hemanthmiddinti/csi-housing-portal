"use client";

import { useState, useCallback } from "react";
import { EstimationResult, getHistory, clearHistory } from "@/lib/api";

export function useEstimatorHistory() {
  const [history, setHistory] = useState<EstimationResult[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      setHistory(data.history);
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(async () => {
    await clearHistory();
    setHistory([]);
  }, []);

  const append = useCallback((results: EstimationResult[]) => {
    setHistory((prev) => [...results, ...prev]);
  }, []);

  return { history, loading, refresh, clear, append };
}
