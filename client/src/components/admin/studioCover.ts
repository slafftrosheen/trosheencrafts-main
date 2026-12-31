import type { ResolvedLine, Line } from "../../../../shared/setStudio";
import { createViewer, type RenderSettings } from "../shop/castViewer";

// Capture the catalogue item in isolation. Never reuse the interactive frame,
// which can contain demonstration props, an exploded assembly or the user's zoom.
export async function makeCover(parts: ResolvedLine[], lines: Line[], settings: RenderSettings) {
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:-2000px;top:0;width:800px;height:720px;pointer-events:none";
  document.body.appendChild(box);
  let viewer: ReturnType<typeof createViewer> | undefined;
  try {
    viewer = createViewer(box, document.createElement("div"), () => {}, "contact");
    const options = { ...settings, view: { ...settings.view, zoom: 100 } };
    await viewer.show(
      parts,
      false,
      lines,
      undefined,
      parts.map(() => false),
      options,
    );
    const canvas = box.querySelector("canvas")!;
    const sample = document.createElement("canvas");
    sample.width = canvas.width;
    sample.height = canvas.height;
    const ctx = sample.getContext("2d", { willReadFrequently: true })!;
    const { width, height } = canvas;
    for (let pass = 0; pass < 3; pass++) {
      if (pass) viewer.zoom(0.84);
      viewer.draw();
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(canvas, 0, 0);
      const rgba = ctx.getImageData(0, 0, width, height).data;
      let left = width,
        right = 0,
        top = height,
        bottom = 0;
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          if (rgba[(y * width + x) * 4 + 3] < 9) continue;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      if (left >= right || top >= bottom) break;
      if (Math.min(left, top, width - right, height - bottom) < 3) continue;
      const out = document.createElement("canvas");
      out.width = 900;
      out.height = 720;
      const w = right - left + 1,
        h = bottom - top + 1;
      const ratio = Math.min(out.width / w, out.height / h);
      const draw = out.getContext("2d")!;
      draw.imageSmoothingQuality = "high";
      draw.drawImage(sample, left, top, w, h, (900 - w * ratio) / 2, (720 - h * ratio) / 2, w * ratio, h * ratio);
      return await new Promise<File>((resolve, reject) => {
        out.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("Не удалось создать обложку"));
            resolve(
              new File([blob], "studio-" + Date.now() + (blob.type === "image/webp" ? ".webp" : ".png"), {
                type: blob.type,
              }),
            );
          },
          "image/webp",
          0.94,
        );
      });
    }
    throw new Error("Проверьте размер модели и ракурс 3D");
  } finally {
    viewer?.dispose();
    box.remove();
  }
}
