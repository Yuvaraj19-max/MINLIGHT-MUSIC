import { apiRequest } from "./api";

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  profileImage: string | null;
  roles: string[];
}

export interface UpdateProfileRequest {
  name: string;
  profileImage?: string | null;
}

export const getMyProfile = async () => {
  return apiRequest<UserProfile>("/users/me", {
    method: "GET",
  });
};

export const updateMyProfile = async (
  profile: UpdateProfileRequest
) => {
  return apiRequest<UserProfile>("/users/me", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
};