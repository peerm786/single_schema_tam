import { Skeleton, SkeletonRow, SkeletonTable } from "@/components/Skeleton";

export default function Loading() {
    return (
        <div className="h-full flex flex-col">

            <div className="flex justify-between items-center px-3 py-2.5 border-b border-torus-border-line">

                <div className=" w-1/2 flex flex-col gap-1">
                    <Skeleton width={200} height={30} animate color="bg-torus-bg-card" />
                    <span className="text-torus-md text-torus-text-opacity-50">
                        <Skeleton width={300} height={20} animate color="bg-torus-bg-card" />
                    </span>
                </div>
                <div className="h-full w-1/2 flex justify-end items-center gap-1">
                    <Skeleton width={300} height={30} animate color="bg-torus-bg-card" />
                    <div className="w-2/6 flex justify-end items-center gap-1  " >
                        <Skeleton width={100} height={30} animate color="bg-torus-bg-card" />
                        <Skeleton width={100} height={30} animate color="bg-torus-bg-card" />
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col gap-2 px-3 py-2.5  overflow-hidden">
                <Skeleton width={200} height={30} animate color="bg-torus-bg-card" />

                <div className="w-full flex justify-end items-center" >


                    <div className="w-1/2 flex justify-end items-center " >
                        <div className="w-2/6  justify-end flex items-center gap-1  " >

                            <Skeleton width={200} height={30} animate color="bg-torus-bg-card" />

                        </div>

                    </div>
                </div>
                <SkeletonTable rows={10} cols={10} />
            </div>
        </div>
    );
}