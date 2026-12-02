const raw = import.meta.env.VITE_API_URL;

if (!raw) throw new Error("Missing env var: VITE_API_URL");

export const API_URL: string = raw.replace(/\/+$/, "");
