import { landscape } from "./brand";
import React, { useEffect, useRef, useState } from "react";
export type Point = { t: number; wpm: number; raw: number; errors: number };
export type Result = {
  points: Point[];
  duration: number;
  wpm: number;
  raw: number;
  accuracy: number;
  correct: number;
  total: number;
  errors: number;
  best: number;
};
const palette = (dark: boolean) =>
  dark
    ? ["#91ffda", "#ccc4ff", "#ff8694", "#faf8ef"]
    : ["#00544a", "#7862aa", "#cb3348", "#17191b"];
function draw(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  r: Result,
  dark: boolean,
  f: number,
) {
  const colors = palette(dark),
    l = 3 * f,
    base = h - f * 1.9;
  const step = Math.max(
    5,
    Math.ceil(Math.max(...r.points.map((p) => p.raw)) / 20) * 5,
  );
  const x = (t: number) => l + (w - l - f) * (t / r.duration);
  const y = (v: number) => base - ((base - f) * v) / (4 * step);
  c.font = f + "px system-ui";
  c.textAlign = "right";
  c.fillStyle = colors[3];
  for (let i = 0; i <= 4; i++) {
    c.fillText(String(i * step), l - 9, y(i * step) + f * 0.35);
    c.fillStyle = colors[3] + "40";
    c.fillRect(l, y(i * step), w - l - f, 1);
    c.fillStyle = colors[3];
  }
  c.textAlign = "center";
  const count = r.duration === 15 || w < 490 ? 3 : 6;
  for (let i = 0; i <= count; i++) {
    let t = (r.duration * i) / count;
    c.fillText(t + "s", x(t), h - 3);
  }
  for (const [j, k] of (["wpm", "raw"] as const).entries()) {
    c.beginPath();
    c.strokeStyle = colors[j];
    c.lineWidth = f * 0.16;
    c.setLineDash(j ? [f * 0.45, f * 0.4] : []);
    r.points.forEach((p) => c.lineTo(x(p.t), y(p[k])));
    c.stroke();
  }
  c.setLineDash([]);
  for (const p of r.points)
    if (p.errors) {
      c.beginPath();
      c.fillStyle = colors[2];
      c.arc(x(p.t), base, 3 + Math.min(p.errors, 4) * 0.55, 0, Math.PI * 2);
      c.fill();
    }
}
export function Chart({ r, dark }: { r: Result; dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [point, set] = useState<Point>();
  useEffect(() => {
    const el = ref.current!;
    const resize = new ResizeObserver(() => {
      const w = el.clientWidth,
        h = el.clientHeight,
        d = devicePixelRatio;
      el.width = w * d;
      el.height = h * d;
      const c = el.getContext("2d")!;
      c.scale(d, d);
      draw(c, w, h, r, dark, w < 490 ? 11 : 14);
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, [r, dark]);
  return (
    <div className="chart">
      <canvas
        aria-label="Cumulative typing speed by second. Use arrow keys for details."
        tabIndex={0}
        ref={ref}
        onPointerLeave={() => set(undefined)}
        onBlur={() => set(undefined)}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow"))
            set(
              r.points[
                Math.min(
                  r.duration - 1,
                  Math.max(
                    0,
                    (point?.t || 0) - (e.key === "ArrowLeft" ? 2 : 0),
                  ),
                )
              ],
            );
        }}
        onPointerMove={(e) => {
          let w = e.currentTarget.clientWidth,
            f = w < 490 ? 11 : 14;
          set(
            r.points[
              Math.min(
                r.duration - 1,
                Math.max(
                  0,
                  Math.round(
                    ((e.nativeEvent.offsetX - 3 * f) / (w - 4 * f)) *
                      r.duration,
                  ) - 1,
                ),
              )
            ],
          );
        }}
      />
      {point && (
        <output
          style={{
            left:
              Math.min(75, Math.max(25, (100 * point.t) / r.duration)) + "%",
          }}
        >
          {point.t}s · {Math.round(point.wpm)} WPM · {Math.round(point.raw)} raw
          · {point.errors} errors
        </output>
      )}
    </div>
  );
}
export async function download(r: Result, dark: boolean) {
  const el = document.createElement("canvas");
  el.width = 1600;
  el.height = 1000;
  const c = el.getContext("2d")!,
    colors = palette(dark);
  const img = new Image();
  img.src = dark ? "./dark.webp" : "./light.webp";
  await img.decode();
  c.drawImage(img, 0, 0, 1600, 1000);
  c.textAlign = "center";
  c.fillStyle = colors[3];
  c.font = "bold 36px system-ui";
  const heading = "typescape   /   " + r.duration + "s English";
  c.fillText(heading, 826, 90);
  c.save();
  c.translate(774 - c.measureText(heading).width / 2, 59);
  c.strokeStyle = colors[0];
  c.lineWidth = 3.4;
  c.lineCap = c.lineJoin = "round";
  c.stroke(new Path2D(landscape));
  c.restore();
  c.font = "bold 68px system-ui";
  c.fillStyle = colors[0];
  c.fillText(r.wpm + " WPM   ·   " + r.accuracy + "% accuracy", 800, 200);
  c.font = "28px system-ui";
  c.fillStyle = colors[3];
  c.fillText(
    r.raw +
      " raw WPM    ·    " +
      r.best +
      " personal best    ·    " +
      r.total +
      " inputs    ·    " +
      r.errors +
      " mistakes",
    800,
    265,
  );
  c.save();
  c.translate(170, 315);
  draw(c, 1260, 300, r, dark, 24);
  c.restore();
  ["━  WPM", "┄  Raw WPM", "●  Errors"].forEach((s, i) => {
    c.fillStyle = colors[i];
    c.fillText(s, 550 + 250 * i, 680);
  });
  return new Promise<string>((resolve, reject) =>
    el.toBlob((blob) =>
      blob
        ? resolve(URL.createObjectURL(blob))
        : reject(new Error("PNG unavailable")),
    ),
  );
}
