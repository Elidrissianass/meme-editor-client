export const ENDPOINTS = {
  requestCode: "/auth/code/request",
  verifyCode: "/auth/code/verify",
  memes: "/memes",
  meme: (id: string) => `/memes/${id}`,
  memeImage: (id: string) => `/memes/${id}/image`,
} as const;
