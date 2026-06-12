import TorusAvatar from "@/components/avatar";
import { useCurrentUser } from "@/lib/query/userList.query";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useProductSelectorStore } from "@/lib/store/product";
import { deleteCookie } from "@/lib/utils/cookiemgmt";
import { cn, getCdnImage } from "@/lib/utils/utility";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog, DialogTrigger, Popover, Button } from "react-aria-components";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { LuLogOut, LuSettings } from "react-icons/lu";
import { useTenant } from "../../TenantProvider";

export default function UserPopup() {
  const router = useRouter();
  const { data: userData, isLoading } = useCurrentUser();
  const { clearAppSelector } = useAppSelectorStore();
  const { clearProduct } = useProductSelectorStore();
  const tenant = useTenant();

  const handleLogout = () => {
    deleteCookie("token");
    clearAppSelector();
    clearProduct();
    router.push(`/${tenant}`);
  };

  const fullName = [userData?.firstName ?? "User", userData?.lastName]
    .filter(Boolean)
    .join(" ");

  const initials = [userData?.firstName, userData?.lastName]
    .filter(Boolean)
    .map((n) => n![0].toUpperCase())
    .join("");

  return (
    <DialogTrigger>


      <Button
        aria-label="User menu"
        className={cn(
          "rounded-full outline-none cursor-pointer",
          "ring-2 ring-transparent hover:ring-torus-accent-color",
          "transition-all duration-200 active:scale-95"
        )}
      >
        <TorusAvatar
          src={getCdnImage(userData?.profile)}
          borderColor="var(--torus-accent-color)"
          radius="full"
          className="size-8"
        />
      </Button>

      <Popover
        placement="bottom end"
        offset={10}
        className={cn(
          "outline-none rounded-xl min-w-[200px]",
          "bg-torus-bg border border-torus-border-line",
          "shadow-lg",
          "popover-animation"
        )}
      >

        <Dialog aria-label="User profile menu" className="outline-none p-1">

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <AiOutlineLoading3Quarters className="animate-spin size-5 text-torus-accent-color" />
            </div>
          ) : (
            <>

              <div className="flex flex-col items-center gap-2 px-4 pt-4 pb-3">
                <div className="relative">
                  <TorusAvatar
                    src={getCdnImage(userData?.profile)}
                    borderColor="var(--torus-accent-color)"
                    radius="full"
                    className="size-12"
                  />

                  <span className="absolute bottom-0 right-0 size-3 rounded-full bg-green-500 border-2 border-torus-bg" />
                </div>

                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[0.82vw] font-semibold text-torus-text leading-tight">
                    {fullName}
                  </span>
                  {userData?.email && (
                    <span className="text-torus-sm text-torus-text-opacity-50 truncate max-w-[160px]">
                      {userData.email}
                    </span>
                  )}
                </div>


                {userData?.role && (
                  <span className={cn(
                    "text-[0.58vw] font-medium px-2.5 py-0.5 rounded-full",
                    "bg-torus-bg-card border border-torus-border-line text-torus-text-opacity-50"
                  )}>
                    {userData.role.role}
                  </span>
                )}
              </div>


              <div className="mx-3 border-t border-torus-border-line" />


              <div className="flex flex-col p-1 gap-0.5">

                <Link
                  href={`/${tenant}/settings`}
                  className={
                    "text-torus-md flex items-center gap-2.5 px-3 py-2 rounded-lg whitespace-nowrap  text-torus-text font-medium hover:bg-torus-bg-card transition-colors duration-150 outline-none"
                  }
                >
                  <LuSettings className="size-[0.9vw] text-torus-text-opacity-50 shrink-0" />
                  Settings
                </Link>

                <div className="mx-2 border-t border-torus-border-line my-0.5" />

                <Button
                  onPress={handleLogout}
                  className={
                    "text-torus-md flex items-center gap-2.5 px-3 py-2 rounded-lg whitespace-nowrap outline-none cursor-pointer  text-red-500 font-medium hover:bg-torus-bg-card transition-colors duration-150 outline-none"
                  }

                >
                  <LuLogOut className="size-[0.9vw] shrink-0" />
                  Log out
                </Button>
              </div>
            </>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}