export const TEXT_LAYER_LIMITS = {
  fontSize: { min: 8, max: 400 },
  strokeWidth: { min: 0, max: 40 },
  maxTextLength: 200,
  defaults: {
    text: "Votre texte",
    fontFamily: "Anton",
    fill: "#ffffff",
    stroke: "#000000",
    align: "center",
  },
} as const;
