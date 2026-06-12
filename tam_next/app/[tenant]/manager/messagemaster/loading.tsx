import { Skeleton, SkeletonTable } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-torus-border-line shrink-0">
        <Skeleton width={160} height={24} animate color="bg-torus-bg-card" />
        <Skeleton width={140} height={30} animate color="bg-torus-bg-card" />
      </div>
      <div className="flex-1 px-3 py-2.5 overflow-hidden">
        <SkeletonTable rows={10} cols={6} />
      </div>
    </div>
  );
}
