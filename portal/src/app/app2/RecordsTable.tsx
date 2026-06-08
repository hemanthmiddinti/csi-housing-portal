"use client";

import { useEffect, useState } from "react";
import { getRecords, RecordFilter } from "@/lib/api";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from "@tanstack/react-table";

interface HouseRow {
  id: number;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
  price: number;
}

interface Props {
  filters: RecordFilter;
  setFilter: <K extends keyof RecordFilter>(key: K, value: RecordFilter[K]) => void;
  reset: () => void;
}

const columnHelper = createColumnHelper<HouseRow>();
const fmtPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const columns = [
  columnHelper.accessor("id", { header: "ID", size: 50 }),
  columnHelper.accessor("squareFootage", { header: "Sq Ft", cell: (i) => i.getValue().toLocaleString() }),
  columnHelper.accessor("bedrooms", { header: "Beds" }),
  columnHelper.accessor("bathrooms", { header: "Baths" }),
  columnHelper.accessor("yearBuilt", { header: "Year" }),
  columnHelper.accessor("lotSize", { header: "Lot", cell: (i) => i.getValue().toLocaleString() }),
  columnHelper.accessor("distanceToCityCenter", { header: "Dist (km)" }),
  columnHelper.accessor("schoolRating", { header: "School" }),
  columnHelper.accessor("price", { header: "Price", cell: (i) => fmtPrice(i.getValue()) }),
];

export default function RecordsTable({ filters, setFilter, reset }: Props) {
  const [data, setData] = useState<HouseRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);

  useEffect(() => {
    setLoading(true);
    getRecords(filters)
      .then((rows) => setData(rows as HouseRow[]))
      .catch((err: Error) => {
        console.error("[RecordsTable] Failed to fetch records:", err.message);
        setData([]);
      })
      .finally(() => setLoading(false));
  }, [filters]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Bedrooms</label>
            <select
              value={filters.bedrooms ?? ""}
              onChange={(e) => setFilter("bedrooms", e.target.value ? Number(e.target.value) : undefined)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              <option value="">All</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Min Price</label>
            <input
              type="number"
              placeholder="e.g. 200000"
              value={filters.minPrice ?? ""}
              onChange={(e) => setFilter("minPrice", e.target.value ? Number(e.target.value) : undefined)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Max Price</label>
            <input
              type="number"
              placeholder="e.g. 500000"
              value={filters.maxPrice ?? ""}
              onChange={(e) => setFilter("maxPrice", e.target.value ? Number(e.target.value) : undefined)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Min Year</label>
            <input
              type="number"
              placeholder="e.g. 1990"
              value={filters.minYear ?? ""}
              onChange={(e) => setFilter("minYear", e.target.value ? Number(e.target.value) : undefined)}
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <button
            onClick={reset}
            className="text-sm text-slate-500 hover:text-slate-800 border border-slate-300 rounded-lg px-3 py-1.5"
          >
            Reset Filters
          </button>
          <span className="text-sm text-slate-400 ml-auto">{data.length} records</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm animate-pulse">Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((h) => (
                      <th
                        key={h.id}
                        onClick={h.column.getToggleSortingHandler()}
                        className="text-left py-2 px-4 text-slate-500 font-medium cursor-pointer select-none hover:text-slate-800"
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {h.column.getIsSorted() === "asc" ? " ↑" : h.column.getIsSorted() === "desc" ? " ↓" : ""}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="border-t border-slate-50 hover:bg-slate-50">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="py-2 px-4 text-slate-700">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
