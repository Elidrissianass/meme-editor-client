import { create } from "zustand";
import { clamp } from "@/utils/canvasRules";
import { TEXT_LAYER_LIMITS } from "@/utils/textLayerRules";

export type TextLayer = {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  rotation: number;
  fontSize: number;
  fontFamily: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  align: "left" | "center" | "right";
};

type EditorImage = {
  src: string;
  name: string;
  type: string;
  width: number;
  height: number;
};

type EditorStore = {
  image: EditorImage | null;
  layers: TextLayer[];
  selectedId: string | null;
  setImage: (image: EditorImage) => void;
  addLayer: (imageWidth: number, imageHeight: number) => void;
  updateLayer: (id: string, patch: Partial<TextLayer>) => void;
  removeLayer: (id: string) => void;
  selectLayer: (id: string | null) => void;
};

function createId() {
  return crypto.randomUUID();
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  image: null,
  layers: [],
  selectedId: null,

  setImage: (image) => {
    const old = get().image;
    if (old) URL.revokeObjectURL(old.src);
    set({ image, layers: [], selectedId: null });
  },

  addLayer: (imageWidth, imageHeight) => {
    const layer: TextLayer = {
      id: createId(),
      ...TEXT_LAYER_LIMITS.defaults,
      x: imageWidth * 0.05,
      y: imageHeight * 0.05,
      width: imageWidth * 0.9,
      rotation: 0,
      fontSize: clamp(
        Math.round(imageWidth / 10),
        TEXT_LAYER_LIMITS.fontSize.min,
        TEXT_LAYER_LIMITS.fontSize.max,
      ),
      strokeWidth: clamp(
        Math.round(imageWidth / 150),
        TEXT_LAYER_LIMITS.strokeWidth.min,
        TEXT_LAYER_LIMITS.strokeWidth.max,
      ),
    };

    set((state) => ({
      layers: [...state.layers, layer],
      selectedId: layer.id,
    }));
  },

  updateLayer: (id, patch) =>
    set((state) => ({
      layers: state.layers.map((layer) =>
        layer.id === id ? { ...layer, ...patch } : layer,
      ),
    })),

  removeLayer: (id) =>
    set((state) => ({
      layers: state.layers.filter((layer) => layer.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  selectLayer: (id) => set({ selectedId: id }),
}));
