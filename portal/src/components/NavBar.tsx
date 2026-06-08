"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home", exact: true },
  { href: "/app1", label: "Property Estimator" },
  { href: "/app2", label: "Market Analysis" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="bg-slate-900 text-white shadow-md no-print">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-8 h-14">
        <Link href="/" className="font-bold text-lg tracking-tight text-indigo-400 shrink-0">
          CSI Housing
        </Link>
        <div className="flex gap-1">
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
      </div>
    </nav>
  );
}
