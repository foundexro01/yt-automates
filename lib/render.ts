import type { Voiceover } from "@/lib/gemini";

export type RenderSegment = Voiceover["segments"][number] & {
  start: number;
  duration: number;
};

export type RenderScene = "title" | "beat" | "outro";

export type RenderInput = {
  title: string;
  hook: string;
  beats: { text: string; label: string }[];
  closing: string;
  segments: RenderSegment[];
  total: number;
};

export type RenderResult = {
  blob: Blob;
  mime: string;
  extension: "mp4" | "webm";
  duration: number;
  width: number;
  height: number;
};

const W = 1080;
const H = 1920;

const C = {
  paper: "#ebe2cf",
  paper2: "#f6efdf",
  paper3: "#fbf6e9",
  ink: "#25221c",
  ink2: "#4d4638",
  ink3: "#6b6352",
  terra: "#a7462a",
  brass: "#ad842f",
  sea: "#2d534a",
  sky: "#5d7f8c",
  moss: "#a9b397",
  rule: "#b9ad95",
  cream: "rgba(45,83,74,0.12)",
};

const COORDS = ["18°31′N · 73°51′E", "21°08′N · 79°05′E", "28°36′N · 77°12′E", "35°41′N · 139°41′E"];

const GAP = 0.3;
const LEAD = 0.3;
const TAIL = 1.2;

export function buildTimeline(voice: Voiceover["segments"]): {
  segments: RenderSegment[];
  total: number;
} {
  let cursor = LEAD;
  const segments = voice.map((segment) => {
    const next: RenderSegment = { ...segment, start: cursor, duration: segment.audio.duration };
    cursor += segment.audio.duration + GAP;
    return next;
  });
  const total = cursor - GAP + TAIL;
  return { segments, total };
}

export function pickMimeType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    "video/mp4;codecs=avc1.42001E,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function easeOut(value: number): number {
  const x = clamp(value);
  return 1 - Math.pow(1 - x, 3);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function cssStack(expression: string, fallback: string): string {
  try {
    const probe = document.createElement("span");
    probe.style.cssText = `position:absolute;left:-9999px;top:-9999px;visibility:hidden;font-family:${expression};`;
    document.body.appendChild(probe);
    const value = getComputedStyle(probe).fontFamily;
    probe.remove();
    return value && value.trim() ? value : fallback;
  } catch {
    return fallback;
  }
}

type Fonts = { display: string; body: string; mono: string };

function makeNoise(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 270;
  canvas.height = 480;
  const g = canvas.getContext("2d");
  if (!g) return canvas;
  const image = g.createImageData(canvas.width, canvas.height);
  const rnd = mulberry32(1337);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = 70 + Math.floor(rnd() * 110);
    image.data[i] = v;
    image.data[i + 1] = v - 8;
    image.data[i + 2] = v - 22;
    image.data[i + 3] = 26;
  }
  g.putImageData(image, 0, 0);
  return canvas;
}

type CaptionChunk = { words: string[]; weight: number };

function chunkWords(text: string, size = 4): CaptionChunk[] {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: CaptionChunk[] = [];
  for (let i = 0; i < words.length; i += size) {
    const slice = words.slice(i, i + size);
    chunks.push({ words: slice, weight: slice.reduce((sum, word) => sum + word.length + 1, 0) });
  }
  return chunks.length ? chunks : [{ words: [""], weight: 1 }];
}

class AtlasRenderer {
  private ctx: CanvasRenderingContext2D;
  private input: RenderInput;
  private fonts: Fonts;
  private noise: HTMLCanvasElement;
  private sceneStart: number[];
  private captions: CaptionChunk[][];

  constructor(private canvas: HTMLCanvasElement, input: RenderInput) {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("This browser cannot draw the episode.");
    this.ctx = context;
    this.input = input;
    this.fonts = {
      display: cssStack("var(--font-display)", "Georgia, serif"),
      body: cssStack("var(--font-body)", "Georgia, serif"),
      mono: cssStack("var(--font-mono)", "Consolas, monospace"),
    };
    this.noise = makeNoise();

    const { segments } = input;
    const count = segments.length;
    this.sceneStart = segments.map((segment, index) =>
      index === 0 ? 0 : Math.max(0, segment.start - GAP / 2)
    );
    this.captions = segments.map((segment) => chunkWords(segment.text));
    if (count === 0) this.sceneStart = [0];
  }

  async prepare(): Promise<void> {
    const probes = [
      `900 100px ${this.fonts.display}`,
      `700 100px ${this.fonts.display}`,
      `italic 400 50px ${this.fonts.body}`,
      `400 50px ${this.fonts.body}`,
      `600 28px ${this.fonts.mono}`,
      `500 28px ${this.fonts.mono}`,
    ];
    try {
      await Promise.all(probes.map((probe) => document.fonts.load(probe).catch(() => null)));
    } catch {
      /* fall back to system fonts */
    }
  }

  private sceneIndexAt(t: number): number {
    let index = 0;
    for (let i = 0; i < this.sceneStart.length; i += 1) {
      if (t >= this.sceneStart[i]) index = i;
    }
    return index;
  }

  draw(t: number): void {
    const ctx = this.ctx;
    const total = this.input.total;
    const time = clamp(t, 0, total);
    const scene = this.sceneIndexAt(time);
    const sceneStart = this.sceneStart[scene] ?? 0;
    const local = time - sceneStart;

    ctx.save();
    this.drawPaper();
    this.drawHeader(scene);
    this.drawCaption(scene, time);
    this.drawProgress(time, total);

    if (scene === 0) this.drawTitleScene(scene, time, local);
    else if (scene >= this.input.segments.length - 1) this.drawOutroScene(local);
    else this.drawBeatScene(scene, time, local);

    if (local < 0.22) {
      ctx.fillStyle = `rgba(236,226,204,${(1 - local / 0.22) * 0.9})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  private drawPaper(): void {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, W, H);
    gradient.addColorStop(0, "#f0e6d2");
    gradient.addColorStop(0.55, C.paper);
    gradient.addColorStop(1, "#e2d5bc");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(120,100,70,0.11)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 90; x < W; x += 90) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = 90; y < H; y += 90) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    const vignette = ctx.createRadialGradient(W / 2, H * 0.42, H * 0.2, W / 2, H * 0.5, H * 0.74);
    vignette.addColorStop(0, "rgba(96,74,40,0)");
    vignette.addColorStop(1, "rgba(96,74,40,0.2)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = 0.85;
    ctx.drawImage(this.noise, 0, 0, W, H);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = "rgba(37,34,28,0.86)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = "rgba(37,34,28,0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 46, W - 92, H - 92);
  }

  private drawHeader(scene: number): void {
    const ctx = this.ctx;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = C.ink;
    ctx.font = `600 28px ${this.fonts.mono}`;
    ctx.fillText("YT AUTOMATES", 84, 138);

    ctx.fillStyle = C.ink2;
    ctx.font = `500 25px ${this.fonts.mono}`;
    ctx.textAlign = "right";
    ctx.fillText(
      `FIELD FILM · ${String(scene + 1).padStart(2, "0")} / ${String(this.input.segments.length).padStart(2, "0")}`,
      996,
      138
    );

    ctx.strokeStyle = "rgba(37,34,28,0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(84, 170);
    ctx.lineTo(996, 170);
    ctx.stroke();
    ctx.textAlign = "left";
  }

  private drawKicker(text: string, y: number, alpha = 1): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C.terra;
    ctx.beginPath();
    ctx.arc(96, y - 11, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(167,70,42,0.25)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(96, y - 11, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.font = `600 30px ${this.fonts.mono}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(text.toUpperCase(), 128, y);
    ctx.restore();
  }

  private fitBlock(
    text: string,
    maxWidth: number,
    maxLines: number,
    startSize: number,
    minSize: number,
    weight: number,
    family: string,
    lineHeight: number,
    style = ""
  ): { size: number; lines: string[]; lineHeight: number } {
    const ctx = this.ctx;
    const words = text.split(/\s+/).filter(Boolean);
    let size = startSize;
    let lines: string[] = [];
    for (; size >= minSize; size -= 2) {
      ctx.font = `${style} ${weight} ${size}px ${family}`.trim();
      lines = [];
      let line = "";
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (ctx.measureText(candidate).width <= maxWidth || !line) line = candidate;
        else {
          lines.push(line);
          line = word;
        }
      }
      if (line) lines.push(line);
      const widest = lines.reduce((max, item) => Math.max(max, ctx.measureText(item).width), 0);
      if (lines.length <= maxLines && widest <= maxWidth) break;
    }
    size = Math.max(size, minSize);
    return { size, lines, lineHeight: size * lineHeight };
  }

  private drawBlock(
    block: { size: number; lines: string[]; lineHeight: number },
    x: number,
    top: number,
    weight: number,
    family: string,
    color: string,
    align: CanvasTextAlign = "left",
    style = ""
  ): number {
    const ctx = this.ctx;
    ctx.font = `${style} ${weight} ${block.size}px ${family}`.trim();
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    let y = top;
    for (const line of block.lines) {
      ctx.fillText(line, x, y);
      y += block.lineHeight;
    }
    ctx.textAlign = "left";
    return y;
  }

  private drawTitleScene(scene: number, time: number, local: number): void {
    const ctx = this.ctx;
    const { title, hook } = this.input;
    const enter = easeOut(local / 0.55);

    ctx.save();
    ctx.globalAlpha = easeOut(local / 0.35);
    this.drawKicker("A field film · one line in", 292);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(0, (1 - enter) * 28);
    const titleBlock = this.fitBlock(title, 912, 4, 118, 78, 900, this.fonts.display, 1.03);
    let y = this.drawBlock(titleBlock, 84, 356, 900, this.fonts.display, C.ink);
    y += 26;
    ctx.strokeStyle = C.terra;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(84, y);
    ctx.lineTo(84 + Math.min(240, 84 + titleBlock.size * 1.7), y);
    ctx.stroke();
    y += 44;

    const hookBlock = this.fitBlock(hook, 900, 3, 60, 46, 400, this.fonts.body, 1.32, "italic");
    y = this.drawBlock(hookBlock, 84, y, 400, this.fonts.body, C.ink2, "left", "italic");
    ctx.restore();

    const cardTop = Math.min(Math.max(y + 54, 980), 1080);
    const cardBottom = 1436;
    const cardEnter = easeOut((local - 0.25) / 0.6);
    ctx.save();
    ctx.globalAlpha = clamp(cardEnter);
    ctx.translate(0, (1 - cardEnter) * 34);
    this.drawMapCard(
      84,
      cardTop,
      912,
      cardBottom - cardTop,
      time,
      clamp((local - 0.3) / 9),
      101 + scene,
      "A FIELD FILM",
      "SHOT IN YOUR BROWSER"
    );
    ctx.restore();
  }

  private drawBeatScene(scene: number, time: number, local: number): void {
    const ctx = this.ctx;
    const segment = this.input.segments[scene];
    const beat = this.input.beats[scene - 1] ?? { text: segment?.text ?? "", label: segment?.label ?? "" };
    const enter = easeOut(local / 0.5);

    ctx.save();
    ctx.globalAlpha = easeOut(local / 0.35);
    this.drawKicker(`Beat ${String(scene).padStart(2, "0")} · ${beat.label}`, 292);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(0, (1 - enter) * 28);
    const block = this.fitBlock(beat.text, 912, 5, 98, 66, 800, this.fonts.display, 1.06);
    let y = this.drawBlock(block, 84, 356, 800, this.fonts.display, C.ink);
    y += 30;
    ctx.fillStyle = C.ink2;
    ctx.font = `500 26px ${this.fonts.mono}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(
      `FIG. ${String(scene + 1).padStart(2, "0")} · ${COORDS[(scene - 1) % COORDS.length]}`,
      84,
      y + 14
    );
    ctx.restore();

    const cardTop = Math.min(Math.max(y + 62, 1040), 1130);
    const cardBottom = 1436;
    const cardEnter = easeOut((local - 0.2) / 0.55);
    ctx.save();
    ctx.globalAlpha = clamp(cardEnter);
    ctx.translate(0, (1 - cardEnter) * 34);
    this.drawMapCard(
      84,
      cardTop,
      912,
      cardBottom - cardTop,
      time,
      clamp(0.12 + scene * 0.22 + ((time - (this.input.segments[scene]?.start ?? 0)) / 10)),
      200 + scene * 7,
      `BEAT ${String(scene).padStart(2, "0")}`,
      beat.label.slice(0, 18).toUpperCase()
    );
    ctx.restore();
  }

  private drawOutroScene(local: number): void {
    const ctx = this.ctx;
    const enter = easeOut(local / 0.55);

    ctx.save();
    ctx.globalAlpha = 0.3;
    this.drawCompass(540, 760, 330);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = easeOut(local / 0.35);
    this.drawKicker("End of the route", 292);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(0, (1 - enter) * 28);
    const line1 = this.fitBlock("Your channel,", 912, 1, 128, 84, 900, this.fonts.display, 1.02);
    let y = this.drawBlock(line1, 84, 372, 900, this.fonts.display, C.ink);
    y += 10;
    const line2 = this.fitBlock("on the map.", 912, 1, 128, 84, 900, this.fonts.display, 1.02);
    const markHeight = line2.size * 0.34;
    ctx.fillStyle = "rgba(173,132,47,0.34)";
    ctx.fillRect(88, y + line2.size * 0.62, line2.lines[0].length * line2.size * 0.49, markHeight);
    y = this.drawBlock(line2, 84, y, 900, this.fonts.display, C.terra);
    y += 50;

    const closing = this.fitBlock(this.input.closing, 880, 3, 60, 46, 400, this.fonts.body, 1.34, "italic");
    y = this.drawBlock(closing, 84, y, 400, this.fonts.body, C.ink2, "left", "italic");
    ctx.restore();

    const stampEnter = easeOut((local - 0.5) / 0.5);
    ctx.save();
    ctx.globalAlpha = clamp(stampEnter);
    this.drawStamp(540, 1230, "MADE IN YOUR BROWSER", -4, 34);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = clamp(stampEnter);
    ctx.fillStyle = C.ink2;
    ctx.font = `500 26px ${this.fonts.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("SCRIPT, VOICE & PIXELS · YOUR GEMINI KEY", 540, 1338);
    ctx.textAlign = "left";
    ctx.restore();
  }

  private drawCaption(scene: number, time: number): void {
    const ctx = this.ctx;
    const segment = this.input.segments[scene];
    if (!segment) return;
    const chunks = this.captions[scene] ?? [{ words: [""], weight: 1 }];
    const progress = clamp((time - segment.start) / Math.max(segment.duration, 0.01));
    const totalWeight = chunks.reduce((sum, chunk) => sum + chunk.weight, 0);
    const target = progress * totalWeight;

    let acc = 0;
    let chunk = chunks[0];
    let chunkOffset = 0;
    for (const item of chunks) {
      if (target <= acc + item.weight || item === chunks[chunks.length - 1]) {
        chunk = item;
        chunkOffset = acc;
        break;
      }
      acc += item.weight;
    }
    const localProgress = clamp((target - chunkOffset) / Math.max(chunk.weight, 1));
    const words = chunk.words;
    const wordWeight = words.reduce((sum, word) => sum + word.length + 1, 0);
    let wordTarget = localProgress * wordWeight;
    let activeWord = words.length - 1;
    let wordAcc = 0;
    for (let i = 0; i < words.length; i += 1) {
      const weight = words[i].length + 1;
      if (wordTarget <= wordAcc + weight || i === words.length - 1) {
        activeWord = i;
        break;
      }
      wordAcc += weight;
    }

    const x = 54;
    const y = 1490;
    const w = 972;
    const h = 250;
    ctx.save();
    ctx.fillStyle = "rgba(37,34,28,0.16)";
    ctx.fillRect(x + 10, y + 10, w, h);
    ctx.fillStyle = "rgba(251,246,233,0.97)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    // fit words into at most two lines
    let size = 68;
    let spaces: number[] = [];
    const maxTextWidth = 850;
    for (; size >= 44; size -= 2) {
      ctx.font = `700 ${size}px ${this.fonts.display}`;
      const spaceWidth = ctx.measureText(" ").width;
      const wordWidths = words.map((word) => ctx.measureText(word).width);
      const lines: number[][] = [[]];
      let lineWidth = 0;
      for (let i = 0; i < words.length; i += 1) {
        const add = (lines[lines.length - 1].length ? spaceWidth : 0) + wordWidths[i];
        if (lineWidth + add > maxTextWidth && lines[lines.length - 1].length > 0) {
          lines.push([i]);
          lineWidth = wordWidths[i];
        } else {
          lines[lines.length - 1].push(i);
          lineWidth += add;
        }
      }
      spaces = wordWidths;
      if (lines.length <= 2) {
        const lineHeight = size * 1.1;
        const totalHeight = lines.length * lineHeight;
        let baseY = y + (h - totalHeight) / 2 + size * 0.06;
        ctx.textBaseline = "top";
        ctx.textAlign = "left";
        for (const line of lines) {
          const lineWords = line;
          const widths = lineWords.map((i) => spaces[i]);
          const lineWidth = widths.reduce((sum, item) => sum + item, 0) + (lineWords.length - 1) * spaceWidth;
          let cursor = x + (w - lineWidth) / 2;
          for (let j = 0; j < lineWords.length; j += 1) {
            const wordIndex = lineWords[j];
            const word = words[wordIndex];
            ctx.fillStyle = wordIndex === activeWord ? C.terra : C.ink;
            ctx.fillText(word, cursor, baseY);
            if (wordIndex === activeWord) {
              ctx.fillStyle = "rgba(173,132,47,0.75)";
              ctx.fillRect(cursor, baseY + size * 0.98, widths[j], 6);
            }
            cursor += widths[j] + spaceWidth;
          }
          baseY += lineHeight;
        }
        break;
      }
    }
    ctx.restore();
  }

  private drawProgress(time: number, total: number): void {
    const ctx = this.ctx;
    const x1 = 84;
    const x2 = 996;
    const y = 1802;
    const ratio = clamp(time / Math.max(total, 0.01));

    ctx.save();
    ctx.strokeStyle = "rgba(37,34,28,0.22)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();

    const headX = x1 + (x2 - x1) * ratio;
    ctx.strokeStyle = C.terra;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(headX, y);
    ctx.stroke();

    ctx.fillStyle = C.paper3;
    ctx.beginPath();
    ctx.arc(headX, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.terra;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = C.terra;
    ctx.beginPath();
    ctx.arc(headX, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = C.ink2;
    ctx.font = `500 25px ${this.fonts.mono}`;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillText(formatTime(time), x1, y + 46);
    ctx.textAlign = "right";
    ctx.fillText(formatTime(total), x2, y + 46);
    ctx.restore();
  }

  private drawStamp(
    cx: number,
    cy: number,
    text: string,
    angle: number,
    fontSize = 30
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.font = `600 ${fontSize}px ${this.fonts.mono}`;
    const width = ctx.measureText(text).width + fontSize * 2.2;
    const height = fontSize * 2.4;
    ctx.globalAlpha *= 0.92;
    ctx.strokeStyle = C.terra;
    ctx.lineWidth = Math.max(3, fontSize * 0.13);
    ctx.strokeRect(-width / 2, -height / 2, width, height);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-width / 2 + 7, -height / 2 + 7, width - 14, height - 14);
    ctx.fillStyle = C.terra;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  private drawCompass(cx: number, cy: number, radius: number): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = C.ink2;
    ctx.fillStyle = C.ink2;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.86, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 32; i += 1) {
      const angle = (i / 32) * Math.PI * 2;
      const inner = i % 4 === 0 ? radius * 0.8 : radius * 0.91;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
      ctx.stroke();
    }

    const star = (length: number, width: number, rotation: number, fill: string) => {
      ctx.save();
      ctx.rotate(rotation);
      ctx.beginPath();
      ctx.moveTo(0, -length);
      ctx.lineTo(width, 0);
      ctx.lineTo(0, length);
      ctx.lineTo(-width, 0);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    };
    star(radius * 0.5, radius * 0.12, Math.PI / 4, "rgba(37,34,28,0.35)");
    star(radius * 0.82, radius * 0.16, 0, C.ink2);
    star(radius * 0.82, radius * 0.16, Math.PI / 2, "rgba(37,34,28,0.4)");
    star(radius * 0.36, radius * 0.1, 0, C.paper);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.055, 0, Math.PI * 2);
    ctx.fillStyle = C.terra;
    ctx.fill();

    ctx.fillStyle = C.ink;
    ctx.font = `600 ${Math.round(radius * 0.16)}px ${this.fonts.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("N", 0, -radius * 0.94);
    ctx.restore();
  }

  private drawMapCard(
    x: number,
    y: number,
    w: number,
    h: number,
    time: number,
    progress: number,
    seed: number,
    cornerLabel: string,
    stampText: string
  ): void {
    const ctx = this.ctx;
    const rnd = mulberry32(seed * 7919 + 13);

    ctx.save();
    ctx.fillStyle = "rgba(37,34,28,0.15)";
    ctx.fillRect(x + 12, y + 12, w, h);
    ctx.fillStyle = C.paper3;
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    ctx.strokeStyle = "rgba(120,100,70,0.16)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let gx = x + 48; gx < x + w; gx += 48) {
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
    }
    for (let gy = y + 48; gy < y + h; gy += 48) {
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
    ctx.stroke();

    // paper land shapes
    const blobs = [
      { cx: 0.24 + rnd() * 0.08, cy: 0.3 + rnd() * 0.1, rx: 0.22 + rnd() * 0.05, ry: 0.24 + rnd() * 0.05, fill: "rgba(169,179,151,0.32)" },
      { cx: 0.68 + rnd() * 0.08, cy: 0.42 + rnd() * 0.1, rx: 0.24 + rnd() * 0.05, ry: 0.28 + rnd() * 0.05, fill: "rgba(169,179,151,0.26)" },
      { cx: 0.44 + rnd() * 0.1, cy: 0.8 + rnd() * 0.06, rx: 0.2 + rnd() * 0.04, ry: 0.16 + rnd() * 0.04, fill: "rgba(93,127,140,0.16)" },
    ];
    for (const blob of blobs) {
      const cx = x + w * blob.cx;
      const cy = y + h * blob.cy;
      const rx = w * blob.rx;
      const ry = h * blob.ry;
      const points: { px: number; py: number }[] = [];
      const count = 9;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const wobble = 0.82 + rnd() * 0.3;
        points.push({ px: cx + Math.cos(angle) * rx * wobble, py: cy + Math.sin(angle) * ry * wobble });
      }
      ctx.beginPath();
      for (let i = 0; i < count; i += 1) {
        const current = points[i];
        const next = points[(i + 1) % count];
        const midX = (current.px + next.px) / 2;
        const midY = (current.py + next.py) / 2;
        if (i === 0) ctx.moveTo((points[count - 1].px + current.px) / 2, (points[count - 1].py + current.py) / 2);
        ctx.quadraticCurveTo(current.px, current.py, midX, midY);
      }
      ctx.closePath();
      ctx.fillStyle = blob.fill;
      ctx.fill();
      ctx.strokeStyle = "rgba(70,86,62,0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // the dashed route
    const route = [
      { x: x + w * 0.12, y: y + h * 0.8 },
      { x: x + w * (0.3 + rnd() * 0.04), y: y + h * (0.66 + rnd() * 0.06) },
      { x: x + w * (0.5 + rnd() * 0.04), y: y + h * (0.74 + rnd() * 0.05) },
      { x: x + w * (0.68 + rnd() * 0.04), y: y + h * (0.52 + rnd() * 0.05) },
      { x: x + w * 0.86, y: y + h * (0.22 + rnd() * 0.04) },
    ];
    const lengths: number[] = [];
    let totalLength = 0;
    for (let i = 0; i < route.length - 1; i += 1) {
      const len = Math.hypot(route[i + 1].x - route[i].x, route[i + 1].y - route[i].y);
      lengths.push(len);
      totalLength += len;
    }
    let remaining = totalLength * clamp(progress, 0, 1);
    const points: { x: number; y: number }[] = [route[0]];
    for (let i = 0; i < route.length - 1 && remaining > 0; i += 1) {
      const len = lengths[i];
      const ratio = Math.min(1, remaining / len);
      points.push({
        x: route[i].x + (route[i + 1].x - route[i].x) * ratio,
        y: route[i].y + (route[i + 1].y - route[i].y) * ratio,
      });
      remaining -= ratio * len;
    }

    ctx.save();
    ctx.strokeStyle = C.terra;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.setLineDash([16, 13]);
    ctx.lineDashOffset = -time * 40;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
    ctx.restore();

    // waypoint rings behind the pin
    let travelled = 0;
    for (let i = 0; i < route.length - 1; i += 1) {
      travelled += lengths[i];
      if (totalLength * clamp(progress, 0, 1) >= travelled - 4) {
        ctx.beginPath();
        ctx.arc(route[i + 1].x, route[i + 1].y, 11, 0, Math.PI * 2);
        ctx.fillStyle = C.paper3;
        ctx.fill();
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    const head = points[points.length - 1];
    const pulse = (Math.sin(time * 5) + 1) / 2;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 20 + pulse * 14, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(167,70,42,${0.4 - pulse * 0.25})`;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(head.x, head.y, 15, 0, Math.PI * 2);
    ctx.fillStyle = C.terra;
    ctx.fill();
    ctx.strokeStyle = C.paper3;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(head.x, head.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = C.paper3;
    ctx.fill();

    // compass rose
    this.drawCompass(x + w - 78, y + 78, 42);

    // corner labels
    ctx.fillStyle = C.ink2;
    ctx.font = `600 24px ${this.fonts.mono}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(cornerLabel, x + 26, y + h - 24);
    ctx.textAlign = "right";
    ctx.fillText("NO. 07", x + w - 26, y + h - 24);
    ctx.textAlign = "left";

    ctx.restore();

    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    this.drawStamp(x + w - 176, y + h * 0.5, stampText, -6, 26);
    ctx.restore();
  }
}

export async function renderEpisode(
  canvas: HTMLCanvasElement,
  input: RenderInput,
  audioCtx: AudioContext,
  options: { onProgress?: (elapsed: number, total: number) => void } = {}
): Promise<RenderResult> {
  if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") {
    throw new Error(
      "This browser cannot record video. Open the desk in Chrome or Edge on a computer."
    );
  }
  const mime = pickMimeType();
  if (!mime) {
    throw new Error("This browser has no supported video recorder. Try Chrome or Edge.");
  }

  canvas.width = W;
  canvas.height = H;
  const renderer = new AtlasRenderer(canvas, input);
  await renderer.prepare();
  renderer.draw(0);

  try {
    await audioCtx.resume();
  } catch {
    /* the context may already be running */
  }

  const destination = audioCtx.createMediaStreamDestination();
  const stream = canvas.captureStream(30);
  for (const track of destination.stream.getAudioTracks()) stream.addTrack(track);

  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: 8_000_000,
    audioBitsPerSecond: 160_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };
  const stopped = new Promise<void>((resolve, reject) => {
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error("The browser recorder stopped unexpectedly."));
  });

  recorder.start(1000);
  const lead = 0.25;
  const t0 = audioCtx.currentTime + lead;
  const sources: AudioBufferSourceNode[] = [];
  for (const segment of input.segments) {
    const source = audioCtx.createBufferSource();
    source.buffer = segment.audio;
    source.connect(audioCtx.destination);
    source.connect(destination);
    source.start(t0 + segment.start);
    sources.push(source);
  }

  const total = input.total;
  await new Promise<void>((resolve, reject) => {
    let frame = 0;
    const finish = () => {
      cancelAnimationFrame(frame);
      resolve();
    };
    const loop = () => {
      const elapsed = Math.max(0, audioCtx.currentTime - t0);
      renderer.draw(Math.min(elapsed, total));
      options.onProgress?.(Math.min(elapsed, total), total);
      if (elapsed >= total + 0.25) {
        finish();
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    try {
      frame = requestAnimationFrame(loop);
    } catch (error) {
      reject(error);
    }
  });

  window.setTimeout(() => {
    try {
      if (recorder.state !== "inactive") recorder.stop();
    } catch {
      /* already stopped */
    }
  }, 40);
  await stopped;
  for (const source of sources) {
    try {
      source.stop();
    } catch {
      /* already ended */
    }
  }
  stream.getTracks().forEach((track) => track.stop());

  const blob = new Blob(chunks, { type: mime.split(";")[0] });
  if (blob.size < 1024) throw new Error("The recorder produced an empty file. Try again.");
  const extension: "mp4" | "webm" = mime.includes("mp4") ? "mp4" : "webm";

  return {
    blob,
    mime: mime.split(";")[0],
    extension,
    duration: total,
    width: W,
    height: H,
  };
}
