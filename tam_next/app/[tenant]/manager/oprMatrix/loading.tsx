import { Skeleton, SkeletonRow } from "@/components/Skeleton";

export default function Loading() {
    return (
        <div className="h-full flex flex-col">

            {/* top bar */}
            <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">
                <div className="flex flex-col gap-1 w-1/3">
                    <Skeleton width={160} height={22} animate color="bg-torus-bg-card" />
                    <Skeleton width={280} height={16} animate color="bg-torus-bg-card" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton width={220} height={32} animate color="bg-torus-bg-card" />
                    <Skeleton width={36} height={32} animate color="bg-torus-bg-card" />
                    <Skeleton width={200} height={32} animate color="bg-torus-bg-card" />
                </div>
            </div>

            {/* body — Organisation Setup skeleton shown by default on initial load */}
            <div className="flex-1 px-3 py-2.5 overflow-hidden">

                {/* Organisation Setup skeleton — tree (org groups → orgs → sub-orgs) */}
                <div className="flex flex-col gap-2 w-full h-full animate-pulse border border-torus-border-line rounded-lg p-3">
                    <Skeleton width={120} height={20} animate color="bg-torus-bg-card" />
                    <div className="flex flex-col gap-2 mt-1">
                        {[1, 2, 3].map((grp) => (
                            <div key={grp} className="flex flex-col gap-1.5">
                                <Skeleton height={32} animate color="bg-torus-bg-card" />
                                <div className="ml-4 flex flex-col gap-1.5">
                                    {[1, 2].map((org) => (
                                        <div key={org} className="flex flex-col gap-1">
                                            <Skeleton height={28} animate color="bg-torus-bg-card" />
                                            <div className="ml-4 flex flex-col gap-1">
                                                <Skeleton height={24} width="85%" animate color="bg-torus-bg-card" />
                                                <Skeleton height={24} width="70%" animate color="bg-torus-bg-card" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
