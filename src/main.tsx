import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "@fontsource/anton";

import "@/index.css";
import Gallery from "@/gallery.tsx";
import Login from "@/login.tsx";
import Meme from "@/meme.tsx";
import Editor from "@/editor.tsx";
import NotFound from "@/notFound.tsx";

document.fonts.load("40px Anton");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/editor" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/meme" element={<Meme />} />
        <Route path="/editor" element={<Editor />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
