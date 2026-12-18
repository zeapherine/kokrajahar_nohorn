// Draws the shareable "support card" on a canvas, entirely in the browser.
// Palette is the campaign palette only (see CLAUDE.md design language).

export type CardFormat = "square" | "wide";

export const CARD_SIZES: Record<CardFormat, { w: number; h: number; label: string }> = {
  square: { w: 1080, h: 1080, label: "Post · 1080×1080" },
  wide: { w: 1200, h: 630, label: "Link preview · 1200×630" },
};

export interface CardOptions {
  format: CardFormat;
  name: string; // optional; empty means a generic supporter card
  badgeNumber: number | null; // Quiet Driver #, when the visitor has pledged
}

const CREAM = "#FFFDF7";
const FOREST = "#0F5132";
const CRIMSON = "#C81D25";
const OCHRE = "#F5B700";
const INDIGO = "#1D1636";

function cssFamily(className: string): string {
  const probe = document.createElement("span");
  probe.className = className;
  probe.style.cssText = "position:absolute;visibility:hidden";
  document.body.appendChild(probe);
  const family = getComputedStyle(probe).fontFamily;
  probe.remove();
  return family;
}

function loadLogo(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = "/images/logo-seal.png";
  });
}

// Aronai-style zigzag band: alternating triangles in the campaign colours.
function drawBand(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = FOREST;
  ctx.fillRect(x, y, w, h);
  const step = h * 1.2;
  const colors = [OCHRE, CRIMSON, CREAM];
  let i = 0;
  for (let px = x - step / 2; px < x + w; px += step, i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(px, y + h);
    ctx.lineTo(px + step / 2, y + h * 0.15);
    ctx.lineTo(px + step, y + h);
    ctx.closePath();
    ctx.fill();
  }
}

// Shrinks the font until the text fits; returns the size used.
function fitText(ctx: CanvasRenderingContext2D, text: string, maxW: number, start: number, min: number, font: (s: number) => string) {
  let size = start;
  ctx.font = font(size);
  while (size > min && ctx.measureText(text).width > maxW) {
    size -= 2;
    ctx.font = font(size);
  }
  return size;
}

export async function drawSupportCard(canvas: HTMLCanvasElement, opts: CardOptions): Promise<void> {
  const { w, h } = CARD_SIZES[opts.format];
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported");

  const serif = cssFamily("font-serif");
  const sans = cssFamily("font-sans");
  await Promise.all([
    document.fonts.load(`700 60px ${serif}`),
    document.fonts.load(`800 60px ${sans}`),
    document.fonts.load(`500 30px ${sans}`),
  ]).catch(() => undefined);
  const logo = await loadLogo();

  const wide = opts.format === "wide";
  const pad = wide ? 56 : 80;
  const bandH = wide ? 34 : 56;
  const name = opts.name.trim().slice(0, 40);

  // Background
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, w, h);
  drawBand(ctx, 0, 0, w, bandH);
  drawBand(ctx, 0, h - bandH, w, bandH);

  // Inner frame
  ctx.strokeStyle = OCHRE;
  ctx.lineWidth = 4;
  ctx.strokeRect(pad / 2, bandH + pad / 2, w - pad, h - 2 * bandH - pad);

  ctx.textBaseline = "alphabetic";
  const cx = w / 2;
  const maxW = w - pad * 2 - 40;
  ctx.textAlign = "center";

  // Vertical rhythm, tuned per format.
  const logoSize = wide ? 84 : 150;
  let y = bandH + (wide ? 44 : 90);
  if (logo) {
    ctx.drawImage(logo, cx - logoSize / 2, y, logoSize, logoSize);
  }
  y += logoSize + (wide ? 34 : 60);

  ctx.fillStyle = FOREST;
  ctx.font = `800 ${wide ? 18 : 28}px ${sans}`;
  ctx.fillText("KOKRAJHAR HORN FREE TOWN", cx, y);
  y += wide ? 56 : 100;

  // Headline
  ctx.fillStyle = INDIGO;
  const headSize = wide ? 54 : 92;
  ctx.font = `700 ${headSize}px ${serif}`;
  ctx.fillText("I support a", cx, y);
  y += headSize * 1.1;
  ctx.fillStyle = CRIMSON;
  ctx.fillText("horn-free Kokrajhar", cx, y);
  y += wide ? 44 : 84;

  // Name and/or badge
  if (name) {
    ctx.fillStyle = INDIGO;
    fitText(ctx, name, maxW, wide ? 34 : 56, 22, (s) => `800 ${s}px ${sans}`);
    ctx.fillText(name, cx, y);
    y += wide ? 18 : 30;
  }
  if (opts.badgeNumber) {
    const label = `MODEL CITIZEN #${opts.badgeNumber}`;
    const fs = wide ? 22 : 34;
    ctx.font = `800 ${fs}px ${sans}`;
    const bw = ctx.measureText(label).width + fs * 1.8;
    const bh = fs * 2;
    const by = y + (name ? 0 : -fs * 0.4);
    ctx.fillStyle = FOREST;
    ctx.beginPath();
    ctx.roundRect(cx - bw / 2, by, bw, bh, bh / 2);
    ctx.fill();
    ctx.fillStyle = OCHRE;
    ctx.fillText(label, cx, by + bh / 2 + fs * 0.35);
  } else if (!name) {
    ctx.fillStyle = INDIGO;
    ctx.font = `500 ${wide ? 24 : 38}px ${sans}`;
    ctx.fillText("I honk only to prevent danger.", cx, y);
  }

  // Footer text sits above the bottom band.
  const footY = h - bandH - (wide ? 50 : 100);
  ctx.fillStyle = CRIMSON;
  ctx.font = `800 ${wide ? 22 : 34}px ${sans}`;
  ctx.fillText("#ISupportHornFreeKokrajhar", cx, footY);
  ctx.fillStyle = INDIGO;
  ctx.globalAlpha = 0.7;
  ctx.font = `500 ${wide ? 16 : 24}px ${sans}`;
  ctx.fillText("Launching 1 January 2027", cx, footY + (wide ? 26 : 42));
  ctx.globalAlpha = 1;
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create image"))), "image/png")
  );
}
