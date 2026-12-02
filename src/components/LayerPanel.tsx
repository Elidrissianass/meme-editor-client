import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEditorStore } from "@/store/editorStore";

import { clamp } from "@/utils/canvasRules";
import {
  IMAGE_UPLOAD_LIMITS,
  validateImageFile,
  validateImageSize,
  fitSize,
} from "@/utils/imageUploadRule";
import { TEXT_LAYER_LIMITS } from "@/utils/textLayerRules";

export const LayerPanel = ({
  onDownload,
  onShare,
  onSave,
  saving,
  saveError,
}: {
  onDownload: () => void;
  onShare: () => void;
  onSave: () => void;
  saving: boolean;
  saveError: string | null;
}) => {
  const [error, setError] = useState<string | null>(null);

  const image = useEditorStore((state) => state.image);
  const layers = useEditorStore((state) => state.layers);
  const selectedId = useEditorStore((state) => state.selectedId);
  const setImage = useEditorStore((state) => state.setImage);
  const addLayer = useEditorStore((state) => state.addLayer);
  const updateLayer = useEditorStore((state) => state.updateLayer);
  const removeLayer = useEditorStore((state) => state.removeLayer);
  const layer = layers.find((item) => item.id === selectedId);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    const fileError = validateImageFile(file);
    if (fileError) return setError(fileError);

    const src = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const sizeError = validateImageSize(img.naturalWidth, img.naturalHeight);
      if (sizeError) {
        URL.revokeObjectURL(src);
        return setError(sizeError);
      }
      setError(null);
      setImage({
        src,
        name: file.name,
        type: file.type,
        ...fitSize(img.naturalWidth, img.naturalHeight),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      setError("This file could not be read as an image.");
    };
    img.src = src;
  }

  const set = (patch: object) => {
    if (layer) updateLayer(layer.id, patch);
  };

  return (
    <div className="flex w-80 flex-col gap-4">
      <div className="grid gap-2">
        <Label htmlFor="file">Image</Label>
        <Input
          id="file"
          type="file"
          accept={IMAGE_UPLOAD_LIMITS.acceptedTypes.join(",")}
          onChange={onFile}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive text-red-500">
            {error}
          </p>
        )}
      </div>

      <Button
        disabled={!image}
        onClick={() => image && addLayer(image.width, image.height)}
      >
        Add text
      </Button>

      {layer && (
        <div className="grid gap-3">
          <Label htmlFor="txt">Text</Label>
          <Textarea
            id="txt"
            maxLength={TEXT_LAYER_LIMITS.maxTextLength}
            value={layer.text}
            onChange={(e) => set({ text: e.target.value })}
          />

          <Label htmlFor="size">Font size</Label>
          <Input
            id="size"
            type="number"
            min={TEXT_LAYER_LIMITS.fontSize.min}
            max={TEXT_LAYER_LIMITS.fontSize.max}
            value={layer.fontSize}
            onChange={(e) => {
              const n = e.target.valueAsNumber;
              if (!Number.isNaN(n))
                set({
                  fontSize: clamp(
                    n,
                    TEXT_LAYER_LIMITS.fontSize.min,
                    TEXT_LAYER_LIMITS.fontSize.max,
                  ),
                });
            }}
          />

          <Label htmlFor="fill">Text color</Label>
          <Input
            id="fill"
            type="color"
            value={layer.fill}
            onChange={(e) => set({ fill: e.target.value })}
          />

          <Label htmlFor="stroke">Outline color</Label>
          <Input
            id="stroke"
            type="color"
            value={layer.stroke}
            onChange={(e) => set({ stroke: e.target.value })}
          />

          <Label htmlFor="sw">Outline thickness</Label>
          <Input
            id="sw"
            type="number"
            min={TEXT_LAYER_LIMITS.strokeWidth.min}
            max={TEXT_LAYER_LIMITS.strokeWidth.max}
            value={layer.strokeWidth}
            onChange={(e) => {
              const n = e.target.valueAsNumber;
              if (!Number.isNaN(n))
                set({
                  strokeWidth: clamp(
                    n,
                    TEXT_LAYER_LIMITS.strokeWidth.min,
                    TEXT_LAYER_LIMITS.strokeWidth.max,
                  ),
                });
            }}
          />

          <Button variant="destructive" onClick={() => removeLayer(layer.id)}>
            Delete text
          </Button>
        </div>
      )}

      <Button variant="secondary" disabled={!image} onClick={onDownload}>
        Download
      </Button>

      <Button disabled={!image} onClick={onShare}>
        Share
      </Button>

      <Button disabled={!image || saving} onClick={onSave}>
        {saving ? "Saving…" : "Save & get link"}
      </Button>
      {saveError && (
        <p role="alert" className="text-sm text-red-500">
          {saveError}
        </p>
      )}
    </div>
  );
};
