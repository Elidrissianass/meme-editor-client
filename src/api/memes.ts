import { request } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { API_URL } from "@/lib/config";

export type Meme = {
  id: string;
  width: number;
  height: number;
  createdAt: string;
};

export type MemePage = {
  items: Meme[];
  nextCursor: string | null;
};

export const listMemes = (cursor?: string | null) => {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return request<MemePage>(`${ENDPOINTS.memes}${query}`);
};

export const getMeme = async (id: string) =>
  (await request<{ meme: Meme }>(ENDPOINTS.meme(id))).meme;

export const uploadMeme = async (file: File) => {
  const form = new FormData();
  form.append("image", file);
  const { meme } = await request<{ meme: Meme }>(ENDPOINTS.memes, {
    method: "POST",
    form,
  });
  return meme;
};

export const memeImageUrl = (id: string) =>
  `${API_URL}${ENDPOINTS.memeImage(id)}`;
