import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="flex h-full w-full gap-4 p-4">

      {/* LEFT SIDEBAR */}
      <div className="w-[220px] flex flex-col gap-3">
        <Skeleton height={20} width="60%" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={30} />
        ))}
      </div>

      {/* RIGHT CONTENT */}
      <div className="flex-1 flex flex-col gap-4">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <Skeleton height={24} width="200px" />
          <div className="flex gap-2">
            <Skeleton height={32} width={80} />
            <Skeleton height={32} width={80} />
          </div>
        </div>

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
    </div>
  );
}