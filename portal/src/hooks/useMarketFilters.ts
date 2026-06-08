"use client";

import { useState, useCallback } from "react";
import { RecordFilter } from "@/lib/api";

export function useMarketFilters(initial: RecordFilter = {}) {
  const [filters, setFilters] = useState<RecordFilter>(initial);

  const setFilter = useCallback(<K extends keyof RecordFilter>(key: K, value: RecordFilter[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => setFilters({}), []);

  return { filters, setFilter, reset };
}
