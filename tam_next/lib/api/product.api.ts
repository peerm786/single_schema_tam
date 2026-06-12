import { getCookie } from "../utils/cookiemgmt";

interface Product {
  psCode: string;
  psName: string;
  psLogo: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const authHeader = () => ({
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${getCookie("token")}`,
  },
});
export const getOprMatrixProducts = async (
  tenant: string,
  token: string,
  ag_code: string,
  app_code: string,
): Promise<Product[]> => {
  const res = await fetch(
    `${BASE_URL}/${tenant}/opr/getAlloprMatrixProducts?ag_code=${ag_code}&app_code=${app_code}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  if (!res.ok) throw new Error("Failed to fetch products");

  const json = await res.json();
  return json.data ?? [];
};
