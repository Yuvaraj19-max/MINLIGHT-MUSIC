
import { apiRequest } from "./api";

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const changePassword = async (
  request: ChangePasswordRequest
) => {
  return apiRequest<{ message: string }>("/users/me/change-password", {
    method: "PUT",
    body: JSON.stringify(request),
  });
};
