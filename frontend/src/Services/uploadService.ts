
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
