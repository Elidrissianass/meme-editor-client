import { useState } from "react";
import { Info } from "lucide-react";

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

  const [showRules, setShowRules] = useState(false);

  const image = useEditorStore((state) => state.image);
  const layers = useEditorStore((state) => state.layers);
  const selectedId = useEditorStore((state) => state.selectedId);
  const setImage = useEditorStore((state) => state.setImage);
  const addLayer = useEditorStore((state) => state.addLayer);
  const updateLayer = useEditorStore((state) => state.updateLayer);
  const removeLayer = useEditorStore((state) => state.removeLayer);
  const layer = layers.find((item) => item.id === selectedId);
  const selectLayer = useEditorStore((state) => state.selectLayer);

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
    <div className="flex flex-col gap-4 rounded-xl border p-4">
      <div className="grid gap-2">
        <div className="flex items-center gap-2">
          <Label htmlFor="file">Image</Label>
          <span className="group relative">
            <button
              type="button"
              aria-label="Upload rules"
              className="text-muted-foreground"
              onClick={() => setShowRules((open) => !open)}
            >
              <Info className="size-4" />
            </button>
            <span
              role="tooltip"
              className={`absolute left-0 top-6 z-10 w-64 rounded-lg border bg-card p-3 text-xs shadow-md group-hover:visible ${
                showRules ? "visible" : "invisible"
              }`}
            >
              <ul className="list-disc space-y-1 pl-4">
                <li>JPEG, PNG or WebP</li>
                <li>
                  Max {IMAGE_UPLOAD_LIMITS.maxFileSizeBytes / (1024 * 1024)} MB
                </li>
                <li>Min {IMAGE_UPLOAD_LIMITS.minSide} px per side</li>
                <li>
                  Max {IMAGE_UPLOAD_LIMITS.maxPixels / 1_000_000} megapixels
                </li>
                <li>
                  Scaled so the longest side is{" "}
                  {IMAGE_UPLOAD_LIMITS.maxLongestSide} px
                </li>
              </ul>
            </span>
          </span>
        </div>

        <Input
          id="file"
          type="file"
          accept={IMAGE_UPLOAD_LIMITS.acceptedTypes.join(",")}
          onChange={onFile}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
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

      {layers.length > 0 && (
        <ul className="grid gap-1">
          {layers.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => selectLayer(item.id)}
                className={`w-full truncate rounded-lg border px-3 py-1.5 text-left text-sm uppercase ${
                  item.id === selectedId
                    ? "border-primary bg-muted"
                    : "hover:bg-muted"
                }`}
              >
                {index + 1}. {item.text || "(empty)"}
              </button>
            </li>
          ))}
        </ul>
      )}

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

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" disabled={!image} onClick={onDownload}>
          Download
        </Button>
        <Button variant="secondary" disabled={!image} onClick={onShare}>
          Share
        </Button>
        <Button
          className="col-span-2"
          disabled={!image || saving}
          onClick={onSave}
        >
          {saving ? "Saving…" : "Save & get link"}
        </Button>
      </div>
      {saveError && (
        <p role="alert" className="text-sm text-destructive">
          {saveError}
        </p>
      )}
    </div>
  );
};
