export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const TOKEN_KEY = "minlightToken";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "/api";

// Convert Railway media paths into complete backend URLs.
// Relative paths remain relative when running local Docker.
function normalizeMediaUrls(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeMediaUrls(item));
  }

  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(
      value as Record<string, unknown>
    )) {
      if (
        typeof item === "string" &&
        ["audioUrl", "coverImage", "image"].includes(key) &&
        (item.startsWith("/uploads/") || item.startsWith("/api/"))
      ) {
        const backendOrigin = new URL(
          API_BASE_URL,
          window.location.origin
        ).origin;

        result[key] = new URL(item, backendOrigin).toString();
      } else {
        result[key] = normalizeMediaUrls(item);
      }
    }

    return result;
  }

  return value;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  const token = localStorage.getItem(TOKEN_KEY);

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const url = `${API_BASE_URL}${
    endpoint.startsWith("/") ? endpoint : `/${endpoint}`
  }`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return {
      success: true,
      message: "Request successful",
      data: undefined as T,
    };
  }

  const responseText = await response.text();

  let result: unknown = null;

  if (responseText.trim()) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(
        `Server returned an invalid response (HTTP ${response.status})`
      );
    }
  }

  if (!response.ok) {
    console.error("DELETE/API ERROR:", {
      status: response.status,
      responseText,
      result,
    });

    throw new Error(
      (result as { message?: string } | null)?.message ||
        `Request failed with status ${response.status}`
    );
  }

  if (!result) {
    return {
      success: true,
      message: "Request successful",
      data: undefined as T,
    };
  }

  return normalizeMediaUrls(result) as ApiResponse<T>;
}

export interface AudiusTrack {
  externalId: string;
  title: string;
  artistName: string;
  coverImage: string;
  audioUrl: string;
  durationSeconds: number;
  source: string;
  permalink: string;
}

export async function getAudiusTrack(
  trackId: string
): Promise<AudiusTrack> {
  const response = await apiRequest<AudiusTrack>(
    `/audius/tracks/${trackId}`
  );

  if (!response.success || !response.data) {
    throw new Error(
      response.message || "Failed to fetch Audius track"
    );
  }

  return response.data;
}