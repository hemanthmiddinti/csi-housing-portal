import { SkeletonStatGrid, SkeletonChart } from "@/components/Skeleton";

export default function App2Loading() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-72 mb-1" />
      <div className="skeleton h-4 w-56" />
      <SkeletonStatGrid count={7} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonChart />
        <SkeletonChart />
      </div>
    </div>
  );
}
