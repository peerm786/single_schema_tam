export default function TenantUsersSkeleton() {
    return (
        <div className="flex flex-col gap-[2vh] w-full animate-pulse">

            {/* Toolbar row */}
            <div className="flex justify-between items-center">
                <div className="h-[2vh] w-[12vw] rounded bg-torus-border-line" />
                <div className="flex gap-[0.5vw]">
                    <div className="h-[3.5vh] w-[10vw] rounded bg-torus-border-line" />
                    <div className="h-[3.5vh] w-[6vw] rounded bg-torus-border-line" />
                </div>
            </div>

            {/* Table header */}
            <div className="flex gap-[1vw] px-3 py-2 border-b border-torus-border-line">
                {["User Code", "User", "Email", "Login ID", "Status", "Date Added", ""].map(
                    (_, i) => (
                        <div
                            key={i}
                            className="flex-1 h-[1.5vh] rounded bg-torus-border-line"
                        />
                    )
                )}
            </div>

            {/* Table rows */}
            {Array.from({ length: 8 }).map((_, i) => (
                <div
                    key={i}
                    className="flex gap-[1vw] px-3 py-3 border-b border-torus-border-line"
                >
                    {Array.from({ length: 7 }).map((_, j) => (
                        <div
                            key={j}
                            className="flex-1 h-[1.5vh] rounded bg-torus-border-line opacity-60"
                        />
                    ))}
                </div>
            ))}
        </div>
    );
}
