# Meme Generator (client)

Upload an image, add text with a live preview, then download, share and save your meme to a public gallery.

- **Live app:** https://meme-editor-client.vercel.app
- **Backend repo:** [meme-editor-backend](https://github.com/Elidrissianass/meme-editor-backend)

Built as the SUPINFO admission mini-project ("Générateur de mèmes").

## Features

| Requirement | How it works |
|---|---|
| Upload an image | JPEG, PNG or WebP. Max 15 MB, max 16 M pixels, min side 200 px. Large images are scaled so the longest side is 1600 px. |
| Add custom text | Drag, resize and rotate text on the canvas. Edit the text, size, color and outline. |
| Real-time preview | The canvas redraws on every change (Konva). |
| Download and share | Download a PNG/JPEG/WebP at full size. Share with the native share menu, or from the meme page: copy link, X, Facebook, WhatsApp. |
| Gallery | Public grid of saved memes, newest first, with "Load more". |

No account is needed to edit, download or share. **Saving** a meme needs a login: email + 6-digit code, no password.

## Stack

React 19, Vite, TypeScript, react-konva, React Router, Tailwind CSS + shadcn/ui, Zustand.

## Decisions

- **Vite + React SPA, not Next.js.** The app is a very interactive client and small. Trade-off: shared links show the same preview card for every meme, not the meme itself.
- **Konva for the canvas.** Draggable and resizable text, and export at full image size.
- **Zustand for the editor.** Small store, no provider. The editor state lives in memory, so a reload clears it. Logging in keeps it, because navigation to `/login` and back is client-side.
- **Session in localStorage.** A JWT (24 h) sent as a `Bearer` token. The client (Vercel) and the API (Railway) are on different sites, and cross-site cookies are fragile. On a `401` the session is cleared.
- **One API layer.** `src/api/` has one file per area (`auth`, `memes`) on top of a single `request()` helper that adds the token and turns every error into an `ApiError`.

## Routes

| Route | What |
|---|---|
| `/` | Redirects to `/editor` |
| `/editor` | Upload, edit, download, share, save |
| `/login` | Email, then code |
| `/gallery` | Public gallery |
| `/meme/:id` | One meme: download, copy link, share |

## Run locally

Needs Node 24 and the [backend](https://github.com/Elidrissianass/meme-editor-backend) running.

```bash
npm install
cp .env-example .env.local   # then set VITE_API_URL
npm run dev
```

| Variable | Example | Notes |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000` | Address of the backend. Public (it ends up in the JS bundle), so never put a secret in a `VITE_` variable. Read at build time. |

The backend must allow the client origin in its `CORS_ORIGIN` (for example `http://localhost:5173`).

## Scripts

| Command | What |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck and production build |
| `npm run lint` | ESLint |
| `npm run preview` | Serve the build locally |

## Project structure

```
src/
  api/          fetch helper, endpoint paths, auth and memes calls
  components/   MemeCanvas, LayerPanel, AppLayout, ui/ (shadcn)
  hooks/        useMemeExport (download and native share)
  store/        editorStore (image, text layers), sessionStore (login)
  utils/        upload and text rules, download, share links
  editor.tsx  login.tsx  gallery.tsx  meme.tsx  notFound.tsx
```

## CI and deploy

- **CI:** GitHub Actions runs lint and build on every push and pull request.
- **Deploy:** Vercel builds on every push to `master`. `vercel.json` rewrites all paths to `index.html` so deep links like `/meme/:id` work. After changing `VITE_API_URL`, redeploy (Vite reads it at build time).

## Known limits

- Shared links show one site-wide preview card, not the meme (SPA, no server rendering).
- No moderation on the public gallery.
- No automated tests yet.
- The editor state is not saved. A reload clears it.
