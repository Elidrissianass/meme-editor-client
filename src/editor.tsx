import { useRef } from "react";
import type Konva from "konva";
import { MemeCanvas } from "@/components/MemeCanvas";
import { LayerPanel } from "@/components/LayerPanel";
import { useMemeExport } from "@/hooks/useMemeExport";

export default function EditorPage() {
  const stageRef = useRef<Konva.Stage>(null);
  const { download, share } = useMemeExport(stageRef);

  return (
    <div className="flex gap-6 p-6">
      <MemeCanvas ref={stageRef} />
      <LayerPanel onDownload={download} onShare={share} />
    </div>
  );
}
