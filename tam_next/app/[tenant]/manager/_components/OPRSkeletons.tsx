import { Skeleton } from "@/components/Skeleton";

export const OrganisationSetupSkeleton = () => {
  return (
    <div className="flex gap-4 w-full h-full border border-torus-border-line rounded-lg p-3">

      {/* LEFT BLOCK */}
      <div className="flex-1 flex flex-col gap-3">
        <Skeleton height={20} width="40%" />

        {[1, 2, 3, 4, 5].map((row) => (
          <div key={row} className="flex flex-col gap-2">
            <Skeleton height={32} />
            <div className="ml-4 flex flex-col gap-2">
              <Skeleton height={28} width="85%" />
              <Skeleton height={24} width="70%" />
            </div>
          </div>
        ))}
      </div>

      {/* RIGHT BLOCK */}
      <div className="flex-1 flex flex-col gap-3">
        <Skeleton height={20} width="50%" />

        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="flex flex-col gap-2">
            <Skeleton height={30} />
            <div className="ml-4 flex flex-col gap-2">
              <Skeleton height={24} width="80%" />
              <Skeleton height={22} width="65%" />
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export const OprMatrixSkeleton = () => {
  return (
    <div className="flex flex-col gap-4 w-full h-full border border-torus-border-line rounded-lg p-3">

      {/* TOP BLOCK (30%) */}
      <div className="flex flex-col items-center justify-center gap-4 h-[25%] w-full">


        {/* 3 CIRCLES - CENTERED */}
        <div className="flex justify-center items-center gap-10 w-full">
          {[1, 2, 3].map((item) => (
            <Skeleton
              key={item}
              width={100}
              height={100}
              circle
            />
          ))}
        </div>

      </div>

      {/* BOTTOM 3 BLOCKS */}
      <div className="flex gap-3 flex-1">

        {[1, 2, 3].map((col) => (
          <div key={col} className="flex-1 flex flex-col gap-2">
            <Skeleton height={18} width="60%" />

            {[1, 2, 3, 4, 5].map((row) => (
              <Skeleton key={row} height={26} />
            ))}
          </div>
        ))}

      </div>

    </div>
  );
};