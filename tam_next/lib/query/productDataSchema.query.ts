import { useQuery } from "@tanstack/react-query";
import { useAppSelectorStore } from "../store/appSelector";
import { useProductSelectorStore } from "../store/product";
import { getCookie } from "../utils/cookiemgmt";
import {
  getAllProductDataList,
  getAllProductDataListById,
} from "../api/productDataSchema.api";
import { useTenant } from "@/app/[tenant]/TenantProvider";

const QK = "tam_product_data_schema";

export const useGetAllProductDataList = (search?: string) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [QK, search, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getAllProductDataList({
        tenant,
        token,
        search,
        app: selectedAppCode ?? "",
        product: selectedProductCode ?? "",
      }),
    staleTime: 0,
    enabled: selectedAppCode && selectedProductCode ? true : false,
    refetchOnMount: true,
  });
};

export const useGetAllProductDataListById = (id: number) => {
  const token = getCookie("token");
  const { selectedAppCode } = useAppSelectorStore();
  const { selectedProductCode } = useProductSelectorStore();
  const tenant = useTenant();

  return useQuery({
    queryKey: [QK, id, selectedAppCode, selectedProductCode],
    queryFn: () =>
      getAllProductDataListById({
        tenant,
        token,
        id,
      }),
    staleTime: 0,
    enabled: id ? true : false,
    refetchOnMount: true,
  });
};
