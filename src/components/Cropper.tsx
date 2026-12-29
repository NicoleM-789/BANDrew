import { useEffect, useRef, useState } from "react";

const SIZE = 600;
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

export default function Cropper({ image, onSave, onCancel }: {
  image: ImageBitmap; onSave: (cover: string) => void; onCancel: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  // at zoom 1 the shorter side exactly fills the square
  const scale = (SIZE / Math.min(image.width, image.height)) * zoom;
  const w = image.width * scale;
  const h = image.height * scale;
  const x = clamp(pos.x, (w - SIZE) / 2);
  const y = clamp(pos.y, (h - SIZE) / 2);

  useEffect(() => {
    canvas.current?.getContext("2d")?.drawImage(image, (SIZE - w) / 2 + x, (SIZE - h) / 2 + y, w, h);
  }, [image, w, h, x, y]);

  return (
    <div className="cropper">
      <p className="muted">Drag to position, slide to zoom.</p>
      <canvas ref={canvas} width={SIZE} height={SIZE}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const ratio = SIZE / e.currentTarget.clientWidth;
          setPos({ x: x + e.movementX * ratio, y: y + e.movementY * ratio });
        }} />
      <input type="range" aria-label="Zoom" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
      <div className="row">
        <button className="lilac" onClick={() => onSave(canvas.current!.toDataURL("image/jpeg", 0.8))}>Use photo</button>
        <button onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
