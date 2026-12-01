import { useRef } from "react";
import type Konva from "konva";
import { useEditorStore } from "@/store/editorStore";
import { MemeCanvas } from "@/components/MemeCanvas";
import { LayerPanel } from "@/components/LayerPanel";
import { displayScale } from "@/utils/canvasRules";

export default function EditorPage() {
  const stageRef = useRef<Konva.Stage>(null);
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

  async function download() {
    const blob = await renderBlob();
    if (!blob || !image) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);

    const ext = blob.type.split("/")[1].replace("jpeg", "jpg");
    const base = image.name.replace(/\.[^.]+$/, "");
    a.download = `${base}-meme.${ext}`;

    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <div className="flex gap-6 p-6">
      <MemeCanvas ref={stageRef} />
      <LayerPanel onDownload={download} />
    </div>
  );
}
