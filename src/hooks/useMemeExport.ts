import type { RefObject } from "react";
import type Konva from "konva";
import { useEditorStore } from "@/store/editorStore";
import { displayScale } from "@/utils/canvasRules";

export const useMemeExport = (stageRef: RefObject<Konva.Stage | null>) => {
  const image = useEditorStore((state) => state.image);

  async function renderBlob(): Promise<Blob | null> {
    const stage = stageRef.current;
    if (!stage || !image) return null;
    const transformer = stage.findOne("Transformer");
    transformer?.hide();
    let dataUrl: string;
    try {
      dataUrl = stage.toDataURL({
        pixelRatio: 1 / displayScale(image.width),
        mimeType: image.type,
        quality: 0.92,
      });
    } finally {
      transformer?.show();
    }
    return (await fetch(dataUrl)).blob();
  }

  async function renderFile(): Promise<File | null> {
    const blob = await renderBlob();
    if (!blob || !image) return null;
    const ext = blob.type.split("/")[1].replace("jpeg", "jpg");
    const base = image.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${base}-meme.${ext}`, { type: blob.type });
  }

  async function download() {
    const file = await renderFile();
    if (!file) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function confirmDownloadFallback(reason: string) {
    if (window.confirm(`${reason} Download the meme instead?`)) download();
  }

  async function share() {
    const file = await renderFile();
    if (!file) return;
    if (!navigator.canShare?.({ files: [file] })) {
      return confirmDownloadFallback(
        "Sharing isn't available on this browser or device.",
      );
    }
    try {
      await navigator.share({ files: [file] });
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      console.error(err);
      confirmDownloadFallback("Sharing failed.");
    }
  }

  return { download, share };
};
