import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-4 w-full">

      {/* TITLE */}
      <Skeleton height={24} width="200px" />

      {/* SEARCH + ACTIONS */}
      <div className="flex gap-3 items-center">
        <Skeleton height={36} width="250px" />
        <Skeleton height={30} width={80} />
        <Skeleton height={30} width={120} />
        <Skeleton height={30} width={120} />
      </div>

      {/* TABLE */}
      <div className="flex flex-col gap-2">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="grid grid-cols-6 gap-3">
            {[...Array(6)].map((_, j) => (
              <Skeleton key={j} height={20} />
            ))}
          </div>
        ))}
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center gap-2 mt-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} height={30} width={30} />
        ))}
      </div>

    </div>
  );
}