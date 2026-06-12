import { Toast } from "@/components/Toast";
import { AxiosService } from "../utils/axiosService";

export const updateUser = async ({
  tenant,
  payload,
  token,
}: {
  tenant : string
  payload: any;
  token: string;
}) => {
  try {
    const { user_id, created_at, updated_at, role, ...safePayload } = payload;

    const response = await AxiosService.patch(
      `${tenant}/users/updateUser`,
      safePayload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (response.status == 200 || response.status == 201) {
      Toast("success", response.data?.message || "User updated successfully");
      return response.data;
    }
  } catch (error) {
    Toast("error", "Error updating user", error);
    console.error("Error updating user:", error);
    throw error;
  }
};