import TorusAvatar from "@/components/avatar";
import { ImageOrFallback } from "@/components/imageFallBack";
import { TableColumn } from "@/components/TorusTable_v2";

export interface TenantUser {
  userUniqueId: string;
  userCode: string;
  firstName: string;
  lastName: string;
  email: string;
  loginId: string;
  status: string;
  dateAdded: string;
  profile?: string;

  //  App user fields (added)
  accessProfile?: string[];
  accessExpires?: string;
  noOfProductsService?: string;
}

export const tenantUserColumns: TableColumn<TenantUser>[] = [

  {
    id: "users",
    label: "User",
    renderCell: (item) => {
      return (
        <div className="flex w-[13.3vw] gap-[0.58vw] items-center">
          <ImageOrFallback
            htmlElement={<TorusAvatar radius="full" size="md" />}
            src={item.profile}
            className="w-[1.66vw] h-[1.66vw] rounded-full object-cover"
          />

          <div className="flex flex-col text-nowrap">
            <h1 className="text-[0.72vw] leading-[1.04vw] text-torus-text">
              {item.loginId}
            </h1>

            <h3 className="text-[0.72vw] leading-[1.04vw] text-torus-text">
              {`${item.firstName ?? ""} ${item.lastName ?? ""}`}
            </h3>

            <h6 className="text-[0.72vw] leading-[1.04vw] text-torus-text-opacity-50">
              {item.email}
            </h6>
          </div>
        </div>
      );
    },
    isRowHeader : true
  },

  {
    id: "dateAdded",
    label: "Date Added",
    renderCell: (item) => {
      if (!item.dateAdded) return "-";
      const date = new Date(item.dateAdded);
      if (isNaN(date.getTime())) return "-";
      return item.dateAdded;
    },
  },

  //  Access Profile (Template)
  {
    id: "accessProfile",
    label: "Access Template",
    renderCell: (item) => {
      if (!item.accessProfile || item.accessProfile.length === 0) return "-";

      return (
        <div className="text-[0.72vw] text-torus-text">
          {item.accessProfile.join(", ")}
        </div>
      );
    },
  },

  //  No of Products / Services
  {
    id: "noOfProductsService",
    label: "Products/Services",
    renderCell: (item) => {
      return (
        <div className="text-[0.72vw] text-torus-text">
          {item.noOfProductsService ?? "-"}
        </div>
      );
    },
  },

  //  Access Expiry
  {
    id: "accessExpires",
    label: "Access Expires",
    renderCell: (item) => {
      if (!item.accessExpires) return "-";

      const date = new Date(item.accessExpires);
      if (isNaN(date.getTime())) return "-";

      return item.accessExpires;
    },
  },
];