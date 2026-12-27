
import { apiRequest } from "./api";

interface UploadResponse {
  fileUrl: string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "/api";

const BACKEND_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin;

function resolveFileUrl(fileUrl: string): string {
  return new URL(fileUrl, `${BACKEND_ORIGIN}/`).toString();
}

export async function uploadAudio(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiRequest<UploadResponse>(
    "/uploads/audio",
    {
      method: "POST",
      body: formData,
    }
  );

  return resolveFileUrl(response.data.fileUrl);
}

export async function uploadCover(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiRequest<UploadResponse>(
    "/uploads/cover",
    {
      method: "POST",
      body: formData,
    }
  );

  return resolveFileUrl(response.data.fileUrl);
}

// Album artwork uses a dedicated ADMIN-only backend endpoint.
export async function uploadAlbumCover(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiRequest<UploadResponse>("/uploads/album-cover", {
    method: "POST",
    body: formData,
  });
  return resolveFileUrl(response.data.fileUrl);
}
