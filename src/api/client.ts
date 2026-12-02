import { API_URL } from "@/lib/config";
import { getValidToken, useSessionStore } from "@/store/sessionStore";

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type RequestOptions = {
  method?: string;
  json?: unknown;
  form?: FormData;
};

export async function request<T>(
  path: string,
  { method = "GET", json, form }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getValidToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (form) {
    body = form;
  } else if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body });
  } catch {
    throw new ApiError(0, "network_error", "Can't reach the server.");
  }

  if (!res.ok) {
    if (res.status === 401) useSessionStore.getState().clearSession();
    const data = await res.json().catch(() => null);
    throw new ApiError(
      res.status,
      data?.error?.code ?? "unknown_error",
      data?.error?.message ?? "Something went wrong.",
    );
  }

  return res.json();
}
