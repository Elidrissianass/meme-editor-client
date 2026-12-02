import { request } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import type { Session } from "@/store/sessionStore";

export const requestCode = (email: string) =>
  request<{ message: string }>(ENDPOINTS.requestCode, {
    method: "POST",
    json: { email },
  });

export const verifyCode = (email: string, code: string) =>
  request<Session>(ENDPOINTS.verifyCode, {
    method: "POST",
    json: { email, code },
  });
