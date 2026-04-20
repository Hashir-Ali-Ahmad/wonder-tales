/**
 * Generates PWA icons as PNG files using Canvas.
 * Run: npx tsx lib/generate-icons.ts
 *
 * Creates simple branded icons with the WonderTales "W" monogram.
 * Replace with proper designed icons before production launch.
 */

import { createCanvas } from "canvas";
import fs from "fs";
import path from "path";

function generateIcon(size: number, filename: string, maskable = false) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background
  const padding = maskable ? size * 0.1 : 0;
  ctx.fillStyle = "#E96479";
  if (maskable) {
    ctx.fillRect(0, 0, size, size);
  } else {
    // Rounded rectangle (circle for small sizes)
    const r = size * 0.2;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(size - r, 0);
    ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size - r);
    ctx.quadraticCurveTo(size, size, size - r, size);
    ctx.lineTo(r, size);
    ctx.quadraticCurveTo(0, size, 0, size - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.fill();
  }

  // Star decoration
  ctx.fillStyle = "#FFD93D";
  const starSize = size * 0.12;
  const starX = size * 0.75 - padding / 2;
  const starY = size * 0.2 + padding / 2;
  ctx.font = `${starSize}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦", starX, starY);

  // "W" letter
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `bold ${size * 0.45}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("W", size / 2, size / 2 + size * 0.02);

  const outDir = path.join(process.cwd(), "public", "icons");
  fs.mkdirSync(outDir, { recursive: true });
  const buffer = canvas.toBuffer("image/png");
  fs.writeFileSync(path.join(outDir, filename), buffer);
  console.log(`Generated: public/icons/${filename} (${size}x${size})`);
}

generateIcon(192, "icon-192.png");
generateIcon(512, "icon-512.png");
generateIcon(512, "icon-512-maskable.png", true);
console.log("Done! PWA icons generated.");
