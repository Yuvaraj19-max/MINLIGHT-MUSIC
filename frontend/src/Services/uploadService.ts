
import { apiRequest } from "./api";

interface UploadResponse {
  fileUrl: string;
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

  return response.data.fileUrl;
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

  return response.data.fileUrl;
}

// Album artwork uses a dedicated ADMIN-only backend endpoint.
export async function uploadAlbumCover(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiRequest<UploadResponse>("/uploads/album-cover", {
    method: "POST",
    body: formData,
  });
  return response.data.fileUrl;
}
