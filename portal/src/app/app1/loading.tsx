import { SkeletonStatGrid, SkeletonChart } from "@/components/Skeleton";

export default function App1Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="skeleton h-8 w-64 mb-1" />
      <div className="skeleton h-4 w-48" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonStatGrid count={8} />
        <SkeletonChart />
      </div>
    </div>
  );
}
