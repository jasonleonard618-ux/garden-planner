// Draws the shareable sun card (AD-02): 1080 × 1350 (4:5). Town only, never the street. Browser only (uses canvas).
import type { SunCardText } from "./sunmap";

export async function drawSunCard(t: SunCardText, opts: { mapUrl?: string | null } = {}): Promise<HTMLCanvasElement> {
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const serif = '"Libre Caslon Text", Georgia, serif', sans = '"Libre Franklin", system-ui, sans-serif', mono = '"IBM Plex Mono", ui-monospace, monospace';
  await Promise.all([`400 120px ${serif}`, `500 36px ${sans}`, `400 28px ${mono}`].map((f) => document.fonts?.load(f).catch(() => null)));
  g.fillStyle = "#F4EFE3"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#1F3D2B"; g.fillRect(0, 0, W, 150);
  g.fillStyle = "#F4EFE3"; g.font = `400 54px ${serif}`; g.textBaseline = "middle"; g.fillText("Hortara", 70, 75);
  g.fillStyle = "#1F3D2B"; g.font = `400 28px ${mono}`; g.textBaseline = "alphabetic";
  g.fillText(t.title, 70, 240);
  let top = 300;
  if (opts.mapUrl) {
    const img = new Image(); img.src = opts.mapUrl;
    await img.decode().catch(() => null);
    if (img.naturalWidth) {
      const s = 520; g.imageSmoothingEnabled = false;
      g.drawImage(img, 70, 290, W - 140, s); g.strokeStyle = "#1F3D2B"; g.lineWidth = 2; g.strokeRect(70, 290, W - 140, s);
      top = 290 + s + 40;
    }
  }
  g.font = `400 ${opts.mapUrl ? 200 : 300}px ${serif}`; g.fillStyle = "#1F3D2B";
  const big = opts.mapUrl ? 200 : 300; g.fillText(t.big, 66, top + big * 0.82);
  g.font = `500 44px ${sans}`; g.fillText(t.unit, 76, top + big + 30);
  g.font = `400 40px ${sans}`; g.fillStyle = "#3C4A3F";
  wrap(g, t.line, 76, top + big + 100, W - 150, 54);
  g.fillStyle = "#B4532A"; g.fillRect(70, H - 150, W - 140, 2);
  g.fillStyle = "#1F3D2B"; g.font = `500 36px ${sans}`;
  g.fillText("Map yours free · lightloam.com/sun", 70, H - 85);
  return c;
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number) {
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (g.measureText(test).width > w && line) { g.fillText(line, x, y); line = word; y += lh; } else line = test;
  }
  if (line) g.fillText(line, x, y);
}
