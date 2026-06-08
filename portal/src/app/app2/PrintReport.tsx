"use client";

import { useToast } from "@/components/Toast";

export default function PrintReport() {
  const { toast } = useToast();

  function handlePrint() {
    toast("Opening print dialog — choose 'Save as PDF'", "info");
    setTimeout(() => window.print(), 300);
  }

  return (
    <button
      onClick={handlePrint}
      className="text-sm bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-4 py-2 rounded-lg transition-colors"
    >
      Export PDF
    </button>
  );
}
