/**
 * Lawnotation workflow canvas animation, ported from MaastrichtU-BISS/biss-graph
 * (src/showcases/lawnotation/Lawnotation.vue & src/showcases/shared/anim.ts) and
 * styled natively in a light theme matching the Lawnotation landing page.
 */

const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const PAPER = "#ffffff";
const INK = "#16324a";
const MUTED = "#64748b";
const SUBTLE_TEXT = "#475569";
const PAPER_LINE = "#cbd5e1";
const CARD_BORDER = "rgba(22, 50, 74, 0.14)";
const CARD_SHADOW = "rgba(22, 50, 74, 0.11)";
const PRIMARY = "#0d5984";
const EMERALD = "#059669";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const progress = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, x) => a + (b - a) * x;
const window01 = (t, a, b, fade = 0.5) =>
  progress(t, a, a + fade) * (1 - progress(t, b - fade, b));

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic drifting dust particles behind the scenes. */
const DUST = (() => {
  const random = mulberry32(3);
  return Array.from({ length: 65 }, () => ({
    x: random(),
    y: random(),
    r: 0.6 + random() * 1.5,
    speed: 0.004 + random() * 0.01,
    phase: random() * Math.PI * 2,
  }));
})();

/** Scene start/end timestamps in seconds (shifted to start immediately on Upload). */
const T = {
  docs: 0,
  assign: 5.5,
  annotate: 11.5,
  agree: 19.5,
  publish: 25.5,
  end: 32.0,
};

export const WORKFLOW_DURATION = T.end;

export const WORKFLOW_SCENES = [
  {
    id: "docs",
    label: "Upload",
    caption: "Upload legal documents: judgments, contracts, legislation. As PDF, HTML or plain text.",
    start: T.docs,
    end: T.assign,
    previewTime: 3.4,
  },
  {
    id: "assign",
    label: "Assign",
    caption: "Assign them to a team of annotators, and let Lawnotation divide the work.",
    start: T.assign,
    end: T.annotate,
    previewTime: 10.6,
  },
  {
    id: "annotate",
    label: "Annotate",
    caption: "Annotators label what matters in the text.",
    start: T.annotate,
    end: T.agree,
    previewTime: 18.4,
  },
  {
    id: "agree",
    label: "Compare",
    caption: "Compare their work: Lawnotation measures how well annotators agree.",
    start: T.agree,
    end: T.publish,
    previewTime: 24.2,
  },
  {
    id: "publish",
    label: "Publish",
    caption: "Export the annotations as JSON, or publish them so others can discover and reuse them.",
    start: T.publish,
    end: T.end,
    previewTime: 30.5,
  },
];

export function sceneAtTime(t) {
  const wrapped = ((t % WORKFLOW_DURATION) + WORKFLOW_DURATION) % WORKFLOW_DURATION;
  let current = WORKFLOW_SCENES[0];
  for (const s of WORKFLOW_SCENES) {
    if (wrapped >= s.start) current = s;
  }
  return current;
}

const TAGS = {
  party: { label: "Party", pill: "#2563eb", highlight: "#3b82f6" },
  obligation: { label: "Obligation", pill: "#d97706", highlight: "#f59e0b" },
  deadline: { label: "Deadline", pill: "#059669", highlight: "#10b981" },
  penalty: { label: "Penalty", pill: "#db2777", highlight: "#ec4899" },
};

const SEGMENTS = [
  { text: "Article 4.", tag: null },
  { text: "The Seller", tag: "party" },
  { text: "shall deliver the goods", tag: "obligation" },
  { text: "to", tag: null },
  { text: "the Buyer", tag: "party" },
  { text: "no later than 1 March 2026.", tag: "deadline" },
  { text: "If the Seller fails to do so, it shall pay", tag: null },
  { text: "a penalty of €500 for each day of delay.", tag: "penalty" },
];

// Second annotator misses one party and labels the penalty as an obligation.
const SECOND = SEGMENTS.map((s, i) => (i === 4 ? null : i === 7 ? "obligation" : s.tag));
const disagree = (i) => SEGMENTS[i].tag !== SECOND[i];
const AGREEMENT = 0.84;

const DOC_TYPES = [
  { label: "PDF", color: "#dc2626" },
  { label: "HTML", color: "#d97706" },
  { label: "TXT", color: "#0d5984" },
];
const DOCS = Array.from({ length: 9 }, (_, i) => ({
  type: DOC_TYPES[i % 3],
  annotator: i % 3,
}));
const ANNOTATORS = ["#2563eb", "#7c3aed", "#059669"];

const JSON_LINES = [
  "{",
  '  "document": "contract-0142.pdf",',
  '  "label": "Deadline",',
  '  "text": "no later than 1 March 2026",',
  '  "start": 87, "end": 113,',
  '  "annotator": 1',
  "}",
];

const DATASETS = [
  "Tenancy judgments",
  "GDPR fines",
  "Employment contracts",
  "Asylum decisions",
  "Supply agreements",
  "Tax rulings",
];

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, radius);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fitSize(ctx, value, maxWidth, size, weight = 600, font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`;
  const width = ctx.measureText(value).width;
  return width > maxWidth ? Math.max(size * 0.55, (size * maxWidth) / width) : size;
}

function drawText(
  ctx,
  value,
  x,
  y,
  size,
  { color = INK, weight = 600, align = "center", alpha = 1, font = FONT, maxWidth = Infinity } = {}
) {
  if (alpha <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  const fitted = maxWidth < Infinity ? fitSize(ctx, value, maxWidth, size, weight, font) : size;
  ctx.font = `${weight} ${fitted}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
  ctx.restore();
}

function drawAmbient(ctx, t, W, H, k) {
  ctx.save();
  ctx.fillStyle = PRIMARY;
  for (const d of DUST) {
    const x = ((d.x + t * d.speed) % 1) * W;
    const y = (d.y + Math.sin(t * 0.2 + d.phase) * 0.01) * H;
    ctx.globalAlpha = 0.06 + 0.05 * Math.sin(t * 0.8 + d.phase);
    ctx.beginPath();
    ctx.arc(x, y, d.r * k * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDocCard(ctx, x, y, k, type, scale = 1) {
  const w = 64 * k * scale;
  const h = 84 * k * scale;

  ctx.save();
  ctx.shadowColor = CARD_SHADOW;
  ctx.shadowBlur = 12 * k * scale;
  ctx.shadowOffsetY = 4 * k * scale;
  ctx.fillStyle = PAPER;
  roundRectPath(ctx, x - w / 2, y - h / 2, w, h, 5 * k * scale);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = CARD_BORDER;
  ctx.lineWidth = Math.max(1, 1.2 * k * scale);
  ctx.stroke();

  ctx.fillStyle = PAPER_LINE;
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(
      x - w * 0.36,
      y - h * 0.22 + i * h * 0.12,
      w * (i === 4 ? 0.4 : 0.72),
      Math.max(1, h * 0.03)
    );
  }

  ctx.fillStyle = type.color;
  roundRectPath(ctx, x - w * 0.4, y - h * 0.44, w * 0.56, h * 0.17, 3 * k * scale);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${11 * k * scale}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(type.label, x - w * 0.12, y - h * 0.355);
  ctx.restore();
}

function drawPerson(ctx, x, y, r, color) {
  ctx.save();
  ctx.shadowColor = "rgba(22, 50, 74, 0.12)";
  ctx.shadowBlur = r * 0.35;
  ctx.shadowOffsetY = r * 0.12;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.beginPath();
  ctx.arc(x, y - r * 0.18, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.78, r * 0.62, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPointer(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, s);
  ctx.lineTo(s * 0.27, s * 0.76);
  ctx.lineTo(s * 0.45, s * 1.12);
  ctx.lineTo(s * 0.6, s * 1.05);
  ctx.lineTo(s * 0.43, s * 0.7);
  ctx.lineTo(s * 0.72, s * 0.7);
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = s * 0.08;
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(22, 50, 74, 0.25)";
  ctx.shadowBlur = s * 0.3;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.stroke();
  ctx.restore();
}

function layoutClause(ctx, pw) {
  const fs = pw / 21;
  const pad = fs * 1.4;
  const lineHeight = fs * 2.7;
  ctx.font = `500 ${fs}px Georgia, "Times New Roman", serif`;
  const space = ctx.measureText(" ").width;
  const words = [];
  let x = pad;
  let y = pad + fs * 1.6;

  SEGMENTS.forEach((s, seg) => {
    s.text.split(" ").forEach((w, j) => {
      const width = ctx.measureText(w).width;
      if (x + width > pw - pad) {
        x = pad;
        y += lineHeight;
      }
      words.push({ text: w, x, y, w: width, seg, first: j === 0 });
      x += width + space;
    });
  });

  return { words, fs, height: y + fs * 1.5, space };
}

function drawPage(ctx, cx, cy, pw, k, alpha, tags, shown, mark = () => 0, cursor = false) {
  if (alpha <= 0.003) return;
  const { words, fs, height, space } = layoutClause(ctx, pw);
  const x0 = cx - pw / 2;
  const y0 = cy - height / 2;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.shadowColor = CARD_SHADOW;
  ctx.shadowBlur = 22 * k;
  ctx.shadowOffsetY = 8 * k;
  ctx.fillStyle = PAPER;
  roundRectPath(ctx, x0, y0, pw, height, 8 * k);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = CARD_BORDER;
  ctx.lineWidth = Math.max(1, 1.4 * k);
  ctx.stroke();

  // Highlights, joined seamlessly across word gaps within a labelled span.
  let pointer = null;
  const segWordIndex = new Map();
  words.forEach((w, i) => {
    const tag = tags[w.seg];
    const j = segWordIndex.get(w.seg) ?? 0;
    segWordIndex.set(w.seg, j + 1);
    if (!tag) return;
    const f = shown(w.seg, j);
    if (f <= 0) return;

    const prev = words[i - 1];
    const next = words[i + 1];
    const joinsPrev = prev && prev.seg === w.seg && prev.y === w.y;
    const joinsNext = next && next.seg === w.seg && next.y === w.y;
    const left = joinsPrev ? 0 : 3 * k;
    const width = w.w + left + (joinsNext ? space : 3 * k);

    ctx.save();
    ctx.globalAlpha *= f * 0.24;
    ctx.fillStyle = TAGS[tag].highlight;
    ctx.fillRect(x0 + w.x - left, y0 + w.y - fs * 0.62, width * easeOut(f), fs * 1.24);
    ctx.restore();

    if (cursor && f < 1) {
      pointer = { x: x0 + w.x - left + width * easeOut(f), y: y0 + w.y + fs * 0.45 };
    }
  });

  ctx.fillStyle = INK;
  ctx.font = `500 ${fs}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  words.forEach((w) => ctx.fillText(w.text, x0 + w.x, y0 + w.y));

  // Label chips above the first word of each labelled segment.
  words.forEach((w) => {
    const tag = tags[w.seg];
    if (!tag || !w.first) return;
    const f = shown(w.seg, 0);
    if (f <= 0) return;

    const label = TAGS[tag].label;
    ctx.font = `700 ${fs * 0.55}px ${FONT}`;
    const lw = ctx.measureText(label).width + fs * 0.6;
    const lh = fs * 0.85;
    const lx = x0 + w.x - 2 * k;
    const ly = y0 + w.y - fs * 0.7 - lh - 4 * k + (1 - easeOut(f)) * 6 * k;

    ctx.save();
    ctx.globalAlpha *= f;
    ctx.fillStyle = TAGS[tag].pill;
    roundRectPath(ctx, lx, ly, lw, lh, lh / 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(label, lx + fs * 0.3, ly + lh / 2);
    ctx.restore();
  });

  if (pointer) drawPointer(ctx, pointer.x, pointer.y, fs * 0.9);

  // Disagreements get a pulsing dashed outline.
  words.forEach((w) => {
    const m = mark(w.seg);
    if (m <= 0) return;
    ctx.save();
    ctx.globalAlpha *= m;
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 2.5 * k;
    ctx.setLineDash([6 * k, 4 * k]);
    ctx.strokeRect(x0 + w.x - 4 * k, y0 + w.y - fs * 0.72, w.w + 8 * k, fs * 1.44);
    ctx.restore();
  });

  ctx.restore();
}

const TAGGED_ORDER = SEGMENTS.map((s, i) => (s.tag ? i : -1)).filter((i) => i >= 0);

/**
 * Draws a single frame of the Lawnotation workflow animation at time `t` (seconds).
 */
export function drawWorkflowFrame(ctx, rawT, W, H) {
  if (!W || !H) return;
  const t = ((rawT % WORKFLOW_DURATION) + WORKFLOW_DURATION) % WORKFLOW_DURATION;
  ctx.clearRect(0, 0, W, H);
  ctx.globalAlpha = 1;

  // Since captions live in the control bar below the stage, the artwork can use
  // the full framed canvas cleanly across compact hero and full-width viewports.
  const k = Math.min(H / 860, W / 1540);
  const safe = { top: H * 0.08, bottom: H * 0.92 };
  const span = safe.bottom - safe.top;
  const cx = W / 2;
  const cy = safe.top + span * 0.5;

  drawAmbient(ctx, t, W, H, k);

  // 1 & 2. Documents and annotators
  const groupAlpha = 1 - progress(t, T.annotate - 0.6, T.annotate);
  if (t >= T.docs && groupAlpha > 0) {
    const pile = (i) => ({
      x: W * 0.3 + ((i % 3) - 1) * 92 * k,
      y: cy + (Math.floor(i / 3) - 1) * 118 * k,
    });
    const annotatorSpacing = Math.min(span * 0.31, 220 * k);
    const annotator = (a) => ({ x: W * 0.66, y: cy + (a - 1) * annotatorSpacing });
    const allocated = (i) => T.assign + 1.0 + i * 0.38;

    const people = progress(t, T.assign + 0.15, T.assign + 0.95) * groupAlpha;
    ANNOTATORS.forEach((color, a) => {
      const p = annotator(a);
      ctx.globalAlpha = people;
      drawPerson(ctx, p.x, p.y, 44 * k, color);
      drawText(ctx, `Annotator ${a + 1}`, p.x + 68 * k, p.y - 6 * k, 22 * k, {
        align: "left",
        color: INK,
        alpha: people,
      });
      const count = DOCS.filter((d, i) => d.annotator === a && t > allocated(i) + 0.75).length;
      if (count) {
        drawText(ctx, `${count} document${count === 1 ? "" : "s"}`, p.x + 68 * k, p.y + 22 * k, 17 * k, {
          align: "left",
          color: MUTED,
          weight: 500,
          alpha: people,
        });
      }
    });

    DOCS.forEach((d, i) => {
      const land = T.docs + 0.15 + i * 0.22;
      const f = easeOut(progress(t, land, land + 0.68));
      if (f <= 0) return;

      const home = pile(i);
      let p = { x: home.x, y: lerp(-90 * k, home.y, f) };
      const move = ease(progress(t, allocated(i), allocated(i) + 0.78));
      if (move > 0) {
        const a = annotator(d.annotator);
        const slot = DOCS.slice(0, i).filter((o) => o.annotator === d.annotator).length;
        const target = { x: a.x - 118 * k - slot * 16 * k, y: a.y + slot * 4 * k };
        p = {
          x: lerp(home.x, target.x, move),
          y: lerp(home.y, target.y, move) - Math.sin(move * Math.PI) * 58 * k,
        };

        ctx.globalAlpha = groupAlpha * 0.45 * (1 - progress(t, allocated(i) + 0.78, allocated(i) + 1.55));
        ctx.strokeStyle = ANNOTATORS[d.annotator];
        ctx.lineWidth = 2 * k;
        ctx.setLineDash([6 * k, 6 * k]);
        ctx.beginPath();
        ctx.moveTo(home.x, home.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.globalAlpha = groupAlpha * progress(t, land, land + 0.3);
      drawDocCard(ctx, p.x, p.y, k, d.type, 1 - move * 0.35);
    });
  }

  // 3 & 4. Annotating one clause, then comparing two annotators
  const pageIn = progress(t, T.annotate - 0.2, T.annotate + 0.6);
  const pageOut = progress(t, T.publish - 0.4, T.publish + 0.2);
  const split = ease(progress(t, T.agree, T.agree + 1.4));
  const segStart = (seg) => T.annotate + 1.1 + TAGGED_ORDER.indexOf(seg) * 1.1;

  if (pageIn > 0 && pageOut < 1) {
    const ratio = layoutClause(ctx, 1000).height / 1000;
    const single = Math.min(W * 0.62, (span * 0.88) / ratio);
    const pair = Math.min(W * 0.365, (span * 0.78) / ratio);
    const pw = lerp(single, pair, split);
    const shownA = (seg, word) =>
      progress(t, segStart(seg) + word * 0.09, segStart(seg) + word * 0.09 + 0.25);
    const marks = (seg) =>
      disagree(seg)
        ? progress(t, T.agree + 2.1, T.agree + 2.5) * (0.65 + 0.35 * Math.sin(t * 5))
        : 0;

    drawPage(
      ctx,
      lerp(cx, cx - W * 0.255, split),
      cy + split * 14 * k,
      pw,
      k,
      pageIn * (1 - pageOut),
      SEGMENTS.map((s) => s.tag),
      shownA,
      marks,
      split < 0.05
    );

    if (split > 0) {
      const shownB = (seg, word) =>
        progress(t, T.agree + 0.75 + seg * 0.12 + word * 0.03, T.agree + 1.15 + seg * 0.12 + word * 0.03);
      drawPage(
        ctx,
        lerp(cx + W * 0.32, cx + W * 0.255, split),
        cy + split * 14 * k,
        pw,
        k,
        progress(split, 0.45, 1) * (1 - pageOut),
        SECOND,
        shownB,
        marks
      );

      const titles = progress(t, T.agree + 0.75, T.agree + 1.35) * (1 - pageOut);
      const { height } = layoutClause(ctx, pw);
      const titleY = cy + split * 14 * k - height / 2 - 28 * k;
      drawText(ctx, "Annotator 1", cx - W * 0.255, titleY, 22 * k, { color: INK, alpha: titles });
      drawText(ctx, "Annotator 2", cx + W * 0.255, titleY, 22 * k, { color: INK, alpha: titles });

      // Agreement meter between the two pages
      const meter = progress(t, T.agree + 2.3, T.agree + 2.9) * (1 - pageOut);
      if (meter > 0) {
        const value = AGREEMENT * ease(progress(t, T.agree + 2.5, T.agree + 4.1));
        const r = Math.min(68 * k, (W * 0.51 - pw) * 0.38);
        const my = cy + 20 * k;
        ctx.globalAlpha = meter;
        ctx.lineCap = "round";
        ctx.lineWidth = Math.max(4, 11 * k);
        ctx.strokeStyle = "rgba(22, 50, 74, 0.12)";
        ctx.beginPath();
        ctx.arc(cx, my, r, Math.PI, 0);
        ctx.stroke();

        ctx.strokeStyle = EMERALD;
        ctx.beginPath();
        ctx.arc(cx, my, r, Math.PI, Math.PI + Math.PI * value);
        ctx.stroke();
        ctx.lineCap = "butt";

        drawText(ctx, value.toFixed(2), cx, my - r * 0.3, r * 0.5, {
          color: INK,
          weight: 700,
          alpha: meter,
        });
        drawText(ctx, "agreement", cx, my + r * 0.32, Math.min(18 * k, r * 0.25), {
          weight: 500,
          color: SUBTLE_TEXT,
          alpha: meter,
        });
      }
    }
  }

  // 5. Export JSON and publish datasets (fades out cleanly before loop restart)
  const pub =
    progress(t, T.publish, T.publish + 0.6) *
    (1 - progress(t, T.end - 0.9, T.end - 0.15));

  if (pub > 0) {
    const cardW = Math.min(W * 0.46, 700 * k);
    const lineH = 34 * k;
    const cardH = JSON_LINES.length * lineH + 40 * k;
    const shrink = ease(progress(t, T.publish + 3.1, T.publish + 3.9));
    const scale = 1 - shrink * 0.52;
    const cardX = lerp(cx - cardW / 2, cx - (cardW * scale) / 2, shrink);
    const cardY = lerp(cy - cardH / 2 - 20 * k, safe.top + 8 * k, shrink);

    ctx.save();
    ctx.globalAlpha = pub;
    ctx.translate(cardX, cardY);
    ctx.scale(scale, scale);
    ctx.shadowColor = CARD_SHADOW;
    ctx.shadowBlur = 18 * k;
    ctx.shadowOffsetY = 6 * k;
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = CARD_BORDER;
    ctx.lineWidth = Math.max(1, 1.5 * k);
    roundRectPath(ctx, 0, 0, cardW, cardH, 10 * k);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.stroke();

    const typed = progress(t, T.publish + 0.35, T.publish + 2.5) * JSON_LINES.join("").length;
    let used = 0;
    ctx.font = `500 ${22 * k}px ${MONO}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    JSON_LINES.forEach((line, i) => {
      const visible = line.slice(0, Math.max(0, Math.floor(typed - used)));
      used += line.length;
      const colon = line.indexOf(":");
      const key = colon < 0 ? visible : visible.slice(0, colon + 1);
      const value = colon < 0 ? "" : visible.slice(colon + 1);
      ctx.fillStyle = colon < 0 ? SUBTLE_TEXT : PRIMARY;
      ctx.fillText(key, 24 * k, 20 * k + i * lineH);
      ctx.fillStyle = EMERALD;
      ctx.fillText(value, 24 * k + ctx.measureText(line.slice(0, colon + 1)).width, 20 * k + i * lineH);
    });
    ctx.restore();

    // Publish button, pressed
    const button =
      progress(t, T.publish + 2.3, T.publish + 2.7) *
      (1 - progress(t, T.publish + 3.3, T.publish + 3.7));
    if (button > 0) {
      const press = 1 - 0.08 * Math.sin(progress(t, T.publish + 2.8, T.publish + 3.1) * Math.PI);
      const bw = 190 * k * press;
      const bh = 56 * k * press;
      const by = cy + cardH / 2 + 28 * k;
      ctx.save();
      ctx.globalAlpha = button * pub;
      ctx.shadowColor = "rgba(13, 89, 132, 0.25)";
      ctx.shadowBlur = 14 * k;
      ctx.shadowOffsetY = 4 * k;
      ctx.fillStyle = PRIMARY;
      roundRectPath(ctx, cx - bw / 2, by - bh / 2, bw, bh, bh / 2);
      ctx.fill();
      ctx.shadowColor = "transparent";
      drawText(ctx, "Publish", cx, by, 22 * k * press, { color: "#ffffff", alpha: button * pub });
      ctx.restore();
    }

    // Published datasets grid
    const gridTop = cy + span * 0.02;
    DATASETS.forEach((name, i) => {
      const f = easeOut(progress(t, T.publish + 3.5 + i * 0.14, T.publish + 4.1 + i * 0.14));
      if (f <= 0) return;
      const col = i % 3;
      const row = Math.floor(i / 3);
      const w = Math.min((W * 0.86 - 48 * k) / 3, 340 * k);
      const h = 92 * k;
      const x = cx + (col - 1) * (w + 24 * k) - w / 2;
      const y = gridTop + row * (h + 22 * k) + (1 - f) * 28 * k;

      ctx.save();
      ctx.globalAlpha = pub * f;
      ctx.shadowColor = CARD_SHADOW;
      ctx.shadowBlur = 14 * k;
      ctx.shadowOffsetY = 4 * k;
      ctx.fillStyle = i === 0 ? PRIMARY : PAPER;
      roundRectPath(ctx, x, y, w, h, 8 * k);
      ctx.fill();
      ctx.shadowColor = "transparent";
      if (i !== 0) {
        ctx.strokeStyle = CARD_BORDER;
        ctx.lineWidth = Math.max(1, 1.2 * k);
        ctx.stroke();
      }
      ctx.restore();

      drawText(ctx, name, x + 22 * k, y + 34 * k, 21 * k, {
        align: "left",
        color: i === 0 ? "#ffffff" : INK,
        alpha: pub * f,
        maxWidth: w - 44 * k,
      });
      drawText(ctx, i === 0 ? "Published just now" : `${120 + i * 37} annotations`, x + 22 * k, y + 62 * k, 16 * k, {
        align: "left",
        weight: 500,
        color: i === 0 ? "rgba(255,255,255,0.82)" : MUTED,
        alpha: pub * f,
      });
    });

    drawText(ctx, "Published annotation tasks, open for anyone to discover", cx, gridTop - 34 * k, 22 * k, {
      maxWidth: W * 0.82,
      color: SUBTLE_TEXT,
      weight: 500,
      alpha: window01(t, T.publish + 4.0, T.end - 0.1, 0.4) * pub,
    });
  }

  ctx.globalAlpha = 1;
}
