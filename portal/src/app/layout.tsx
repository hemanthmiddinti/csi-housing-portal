import type { Metadata } from "next";
import "./globals.css";
import NavBar from "@/components/NavBar";
import { ToastProvider } from "@/components/Toast";

export const metadata: Metadata = {
  title: "CSI Housing Portal",
  description: "Property Value Estimator & Market Analysis",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50">
        <ToastProvider>
          <NavBar />
          <main className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">{children}</main>
        </ToastProvider>
      </body>
    </html>
  );
}
