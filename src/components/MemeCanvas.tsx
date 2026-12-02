import { forwardRef, useEffect, useRef, useState } from "react";
import Konva from "konva";
import { Stage, Layer, Image as KImage, Text, Transformer } from "react-konva";
import useImage from "use-image";
import { useEditorStore } from "@/store/editorStore";
import { displayScale } from "@/utils/canvasRules";

export const MemeCanvas = forwardRef<Konva.Stage>(
  function MemeCanvas(_, stageRef) {
    const image = useEditorStore((state) => state.image);
    const layers = useEditorStore((state) => state.layers);
    const selectedId = useEditorStore((state) => state.selectedId);
    const selectLayer = useEditorStore((state) => state.selectLayer);
    const updateLayer = useEditorStore((state) => state.updateLayer);
    const [bg] = useImage(image?.src ?? "");
    const trRef = useRef<Konva.Transformer>(null);
    const boxRef = useRef<HTMLDivElement>(null);
    const [boxWidth, setBoxWidth] = useState(0);

    useEffect(() => {
      const box = boxRef.current;
      if (!box) return;
      const observer = new ResizeObserver(([entry]) =>
        setBoxWidth(entry.contentRect.width),
      );
      observer.observe(box);
      return () => observer.disconnect();
    }, []);

    useEffect(() => {
      const transformer = trRef.current;
      if (!transformer) return;
      const node = selectedId
        ? transformer.getStage()?.findOne("#" + selectedId)
        : null;
      transformer.nodes(node ? [node] : []);
      transformer.getLayer()?.batchDraw();
    }, [selectedId, layers.length]);

    const scale = image ? displayScale(image.width, boxWidth) : 0;

    return (
      <div
        ref={boxRef}
        className="flex min-h-64 w-full items-center justify-center"
      >
        {!image && (
          <p className="text-sm text-muted-foreground">
            Upload an image to start.
          </p>
        )}
        {image && boxWidth > 0 && (
          <Stage
            ref={stageRef}
            width={image.width * scale}
            height={image.height * scale}
            scaleX={scale}
            scaleY={scale}
            onMouseDown={(event) => {
              if (event.target === event.target.getStage()) selectLayer(null);
            }}
            onTouchStart={(event) => {
              if (event.target === event.target.getStage()) selectLayer(null);
            }}
          >
            <Layer>
              <KImage
                image={bg}
                width={image.width}
                height={image.height}
                listening={false}
              />
              {layers.map((layer) => (
                <Text
                  key={layer.id}
                  id={layer.id}
                  text={layer.text.toUpperCase()}
                  x={layer.x}
                  y={layer.y}
                  width={layer.width}
                  rotation={layer.rotation}
                  fontSize={layer.fontSize}
                  fontFamily={layer.fontFamily}
                  align={layer.align}
                  fill={layer.fill}
                  stroke={layer.stroke}
                  strokeWidth={layer.strokeWidth}
                  fillAfterStrokeEnabled
                  lineJoin="round"
                  draggable
                  onMouseDown={() => selectLayer(layer.id)}
                  onTouchStart={() => selectLayer(layer.id)}
                  onDragEnd={(event) => {
                    updateLayer(layer.id, {
                      x: event.target.x(),
                      y: event.target.y(),
                    });
                  }}
                  onTransform={(event) => {
                    const node = event.target;
                    node.setAttrs({
                      width: node.width() * node.scaleX(),
                      scaleX: 1,
                      scaleY: 1,
                    });
                  }}
                  onTransformEnd={(event) => {
                    const node = event.target;
                    updateLayer(layer.id, {
                      x: node.x(),
                      y: node.y(),
                      width: node.width(),
                      rotation: node.rotation(),
                    });
                  }}
                />
              ))}
              <Transformer
                ref={trRef}
                enabledAnchors={["middle-left", "middle-right"]}
                boundBoxFunc={(oldBox, newBox) =>
                  Math.abs(newBox.width) < 40 ? oldBox : newBox
                }
              />
            </Layer>
          </Stage>
        )}
      </div>
    );
  },
);
