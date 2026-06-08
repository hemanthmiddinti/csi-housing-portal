"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Home", exact: true },
  { href: "/app1", label: "Property Estimator" },
  { href: "/app2", label: "Market Analysis" },
];

function ModelStatusDot() {
  const [status, setStatus] = useState<"loading" | "ok" | "down">("loading");

  useEffect(() => {
    const ML_URL = process.env.NEXT_PUBLIC_ESTIMATOR_API_URL || "http://localhost:8001";
    fetch(`${ML_URL}/health`)
      .then((r) => setStatus(r.ok ? "ok" : "down"))
      .catch(() => setStatus("down"));
  }, []);

  const colors = { loading: "bg-slate-400 animate-pulse-dot", ok: "bg-emerald-400", down: "bg-red-400" };
  const labels = { loading: "Checking…", ok: "Services online", down: "Services offline" };

  return (
    <div className="flex items-center gap-1.5 text-xs text-slate-400">
      <span className={`w-2 h-2 rounded-full ${colors[status]}`} />
      {labels[status]}
    </div>
  );
}

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="bg-slate-900 text-white shadow-md no-print">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-8 h-14">
        <Link href="/" className="font-bold text-lg tracking-tight text-indigo-400 shrink-0">
          CSI Housing
        </Link>
        <div className="flex gap-1 flex-1">
          {links.map((l) => {
            const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "text-slate-300 hover:text-white hover:bg-slate-700"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
        <ModelStatusDot />
      </div>
    </nav>
  );
}
