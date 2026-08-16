import { getApiClient, getApiErrorMessage } from "@/lib/api/client";

export interface UploadResult {
  url: string;
  path: string;
  bucket: string;
  originalName: string;
  resourceType: "image" | "video" | "document";
}

export async function uploadFileToStorage(
  file: File,
  options?: { bucket?: string; folder?: string }
): Promise<UploadResult> {
  const formData = new FormData();
  formData.append("file", file);
  if (options?.bucket) formData.append("bucket", options.bucket);
  if (options?.folder) formData.append("folder", options.folder);

  const api = getApiClient();
  const { data } = await api.post("/api/storage/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (data.success && data.data) {
    return data.data as UploadResult;
  }

  throw new Error(data.message || "Upload failed");
}