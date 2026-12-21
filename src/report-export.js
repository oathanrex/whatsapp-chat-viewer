import { jsPDF } from "jspdf";
import JSZip from "jszip";

function sanitizeFileSlug(name) {
  const cleaned = String(name || "whatsapp-chat")
    .replace(/[^a-z0-9_\-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 72)
    .replace(/-+$/g, "");
  return cleaned || "whatsapp-chat";
}

function csvCell(val) {
  let s = val === null || val === undefined ? "" : String(val);
  // Guard against spreadsheet formula injection (e.g. phone numbers like +91...)
  if (/^[=+\-@\t\r]/.test(s)) {
    s = "'" + s;
  }
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsvRow(cells) {
  return cells.map(csvCell).join(",");
}

function asciiSafe(str) {
  // jsPDF built-in Helvetica supports Latin-1; normalize common typographic punctuation cleanly
  return String(str || "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u00b7/g, " | ")
    .replace(/[^\x20-\xFF]/g, "")
    .trim() || "—";
}

function asciiSafeMultiline(str) {
  const rawLines = String(str || "").replace(/\r\n?/g, "\n").split("\n");
  const cleaned = rawLines.map((line) =>
    line
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/\u2026/g, "...")
      .replace(/\u00b7/g, " | ")
      .replace(/[^\x20-\xFF]/g, "")
      .trimEnd()
  );
  const joined = cleaned.join("\n").trim();
  return joined || "—";
}

function yieldFrame() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function createAbortError(message = "Export cancelled by user.") {
  const err = new Error(message);
  err.name = "AbortError";
  return err;
}

function throwIfAborted(signal, message) {
  if (signal && signal.aborted) {
    throw createAbortError(message);
  }
}

function normalizePunct(str) {
  return String(str || "")
    .replace(/\r\n?/g, "\n")
    // Strip invisible WhatsApp directional / formatting markers so Latin/English text stays lightweight vector PDF text
    .replace(/[\u200B\u200C\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
    // Normalize narrow / non-breaking spaces (e.g. iOS WhatsApp "10:42\u202fpm") to regular ASCII space
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u00b7/g, " | ")
    .replace(/\u2022/g, "-");
}

function hasNonLatin1(str) {
  return /[^\x09\x0A\x0D\x20-\xFF]/.test(normalizePunct(str));
}

let sharedPdfTextCanvas = null;
function getPdfTextCanvas() {
  if (typeof document === "undefined") return null;
  if (!sharedPdfTextCanvas) {
    sharedPdfTextCanvas = document.createElement("canvas");
  }
  return sharedPdfTextCanvas;
}

const PDF_MM_TO_PX = 96 / 25.4;
const docImageCacheMap = new WeakMap();

function getDocImageCache(doc) {
  let cache = docImageCacheMap.get(doc);
  if (!cache) {
    cache = { map: new Map(), seq: 0 };
    docImageCacheMap.set(doc, cache);
  }
  return cache;
}

function wrapSmartPdfLines(doc, text, maxWidthMm, fontSizePt = 9.2, fontStyle = "normal") {
  const normalized = normalizePunct(text).trimEnd();
  if (!normalized) return [];
  if (!hasNonLatin1(normalized) || typeof document === "undefined") {
    const safe = hasNonLatin1(normalized) ? asciiSafeMultiline(normalized) : normalized;
    doc.setFont("helvetica", fontStyle === "italic" ? "italic" : (fontStyle === "bold" ? "bold" : "normal"));
    doc.setFontSize(fontSizePt);
    return doc.splitTextToSize(safe, maxWidthMm).map((line) => ({ text: line, unicode: false }));
  }

  const canvas = getPdfTextCanvas();
  const ctx = canvas ? canvas.getContext("2d") : null;
  if (!ctx) {
    const safe = asciiSafeMultiline(normalized);
    doc.setFont("helvetica", fontStyle === "italic" ? "italic" : (fontStyle === "bold" ? "bold" : "normal"));
    doc.setFontSize(fontSizePt);
    return doc.splitTextToSize(safe, maxWidthMm).map((line) => ({ text: line, unicode: false }));
  }

  const fontPx = (fontSizePt * 96) / 72;
  const weight = fontStyle === "bold" ? "700" : "400";
  const italic = fontStyle === "italic" ? "italic " : "";
  ctx.font = `${italic}${weight} ${fontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  const maxWidthPx = Math.max(40, maxWidthMm * PDF_MM_TO_PX);

  const out = [];
  const rawParagraphs = normalized.split("\n");
  for (const para of rawParagraphs) {
    if (!para) {
      out.push({ text: "", unicode: false });
      continue;
    }
    if (!hasNonLatin1(para)) {
      doc.setFont("helvetica", fontStyle === "italic" ? "italic" : (fontStyle === "bold" ? "bold" : "normal"));
      doc.setFontSize(fontSizePt);
      const latinWrapped = doc.splitTextToSize(para, maxWidthMm);
      for (const lw of latinWrapped) {
        out.push({ text: lw, unicode: false });
      }
      continue;
    }

    const words = para.split(/(\s+)/);
    let current = "";
    for (const part of words) {
      const candidate = current + part;
      if (!current.trim() && part.trim() === "") continue;
      if (ctx.measureText(candidate).width <= maxWidthPx || !current) {
        if (ctx.measureText(candidate).width > maxWidthPx && !current) {
          let chunk = "";
          for (const ch of Array.from(part)) {
            if (ctx.measureText(chunk + ch).width > maxWidthPx && chunk) {
              out.push({ text: chunk, unicode: hasNonLatin1(chunk) });
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = candidate;
        }
      } else {
        const trimmed = current.trimEnd();
        out.push({ text: trimmed, unicode: hasNonLatin1(trimmed) });
        current = part.trimStart();
      }
    }
    if (current.trimEnd()) {
      const trimmed = current.trimEnd();
      out.push({ text: trimmed, unicode: hasNonLatin1(trimmed) });
    }
  }
  return out;
}

function measureSmartPdfWidthMm(doc, rawText, fontSizePt = 9.2, fontStyle = "normal") {
  const text = normalizePunct(rawText);
  if (!text) return 0;
  const useUnicode = hasNonLatin1(text);
  if (!useUnicode || typeof document === "undefined") {
    const safe = useUnicode ? asciiSafe(text) : text;
    doc.setFont("helvetica", fontStyle === "italic" ? "italic" : (fontStyle === "bold" ? "bold" : "normal"));
    doc.setFontSize(fontSizePt);
    return doc.getTextWidth(safe);
  }
  const canvas = getPdfTextCanvas();
  const ctx = canvas ? canvas.getContext("2d") : null;
  if (!ctx) {
    doc.setFont("helvetica", fontStyle === "italic" ? "italic" : (fontStyle === "bold" ? "bold" : "normal"));
    doc.setFontSize(fontSizePt);
    return doc.getTextWidth(asciiSafe(text));
  }
  const fontPx = (fontSizePt * 96) / 72;
  const weight = fontStyle === "bold" ? "700" : "400";
  const italic = fontStyle === "italic" ? "italic " : "";
  ctx.font = `${italic}${weight} ${fontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  return (ctx.measureText(text).width + 4) / PDF_MM_TO_PX;
}

function drawSmartPdfLine(doc, lineObj, xMm, baselineYMm, options = {}) {
  const rawText = typeof lineObj === "string" ? lineObj : String((lineObj && lineObj.text) || "");
  const text = normalizePunct(rawText);
  if (!text) return;
  const fontSizePt = options.fontSize || 9.2;
  const fontStyle = options.fontStyle || "normal";
  const rgb = options.color || [30, 41, 59];
  const align = options.align || "left";
  const useUnicode = (typeof lineObj === "object" && lineObj !== null && "unicode" in lineObj)
    ? (lineObj.unicode && hasNonLatin1(text))
    : hasNonLatin1(text);

  if (!useUnicode || typeof document === "undefined") {
    const safe = useUnicode ? asciiSafe(text) : text;
    doc.setFont("helvetica", fontStyle === "italic" ? "italic" : (fontStyle === "bold" ? "bold" : "normal"));
    doc.setFontSize(fontSizePt);
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    const textOpts = align === "right" ? { align: "right" } : (align === "center" ? { align: "center" } : undefined);
    doc.text(safe, xMm, baselineYMm, textOpts);
    return;
  }

  const canvas = getPdfTextCanvas();
  const ctx = canvas ? canvas.getContext("2d") : null;
  if (!ctx) {
    doc.setFont("helvetica", fontStyle === "italic" ? "italic" : (fontStyle === "bold" ? "bold" : "normal"));
    doc.setFontSize(fontSizePt);
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
    const textOpts = align === "right" ? { align: "right" } : (align === "center" ? { align: "center" } : undefined);
    doc.text(asciiSafe(text), xMm, baselineYMm, textOpts);
    return;
  }

  const cache = getDocImageCache(doc);
  const cacheKey = `${fontSizePt}|${fontStyle}|${rgb[0]},${rgb[1]},${rgb[2]}|${text}`;
  const cached = cache.map.get(cacheKey);
  if (cached) {
    const padLeftMm = cached.padLeftMm || 0;
    const drawX = align === "right"
      ? xMm - cached.wMm + padLeftMm
      : (align === "center" ? xMm - cached.wMm / 2 : xMm - padLeftMm);
    const topYMm = baselineYMm - cached.baselineOffsetMm;
    doc.addImage(cached.dataUrl, "PNG", drawX, topYMm, cached.wMm, cached.hMm, cached.alias, "FAST");
    return;
  }

  const scale = 1.75;
  const fontPx = (fontSizePt * 96) / 72;
  const weight = fontStyle === "bold" ? "700" : "400";
  const italic = fontStyle === "italic" ? "italic " : "";
  const fontSpec = `${italic}${weight} ${fontPx}px -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.font = fontSpec;

  const padLeftPx = 2;
  const measuredW = Math.max(8, Math.ceil(ctx.measureText(text).width + 8));
  const boxH = Math.ceil(fontPx * 1.42);
  canvas.width = Math.ceil(measuredW * scale);
  canvas.height = Math.ceil(boxH * scale);

  const drawCtx = canvas.getContext("2d");
  drawCtx.setTransform(scale, 0, 0, scale, 0, 0);
  drawCtx.clearRect(0, 0, measuredW, boxH);
  drawCtx.font = fontSpec;
  drawCtx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  drawCtx.textBaseline = "alphabetic";
  const baselinePx = Math.round(fontPx * 1.08);
  drawCtx.fillText(text, padLeftPx, baselinePx);

  const wMm = measuredW / PDF_MM_TO_PX;
  const hMm = boxH / PDF_MM_TO_PX;
  const padLeftMm = padLeftPx / PDF_MM_TO_PX;
  const baselineOffsetMm = baselinePx / PDF_MM_TO_PX;
  const topYMm = baselineYMm - baselineOffsetMm;
  const drawX = align === "right"
    ? xMm - wMm + padLeftMm
    : (align === "center" ? xMm - wMm / 2 : xMm - padLeftMm);
  const dataUrl = canvas.toDataURL("image/png");
  const alias = `u_${++cache.seq}`;
  if (cache.map.size < 4500) {
    cache.map.set(cacheKey, { alias, dataUrl, wMm, hMm, baselineOffsetMm, padLeftMm });
  }
  doc.addImage(dataUrl, "PNG", drawX, topYMm, wMm, hMm, alias, "FAST");
}

/**
 * Strips unpaired UTF-16 surrogates and illegal XML 1.0 control bytes so Word/Docs/LibreOffice
 * never reject generated .docx documents as malformed XML.
 */
export function sanitizeXmlText(str) {
  const input = String(str == null ? "" : str).replace(/\r\n?/g, "\n");
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code >= 0xD800 && code <= 0xDBFF) {
      const next = i + 1 < input.length ? input.charCodeAt(i + 1) : 0;
      if (next >= 0xDC00 && next <= 0xDFFF) {
        out += input[i] + input[i + 1];
        i++;
      }
      continue;
    }
    if (code >= 0xDC00 && code <= 0xDFFF) {
      continue;
    }
    if (
      code === 0x09 ||
      code === 0x0A ||
      code === 0x0D ||
      (code >= 0x20 && code <= 0xD7FF) ||
      (code >= 0xE000 && code <= 0xFFFD)
    ) {
      out += input[i];
    }
  }
  return out;
}

export function escapeXml(str) {
  return sanitizeXmlText(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getParticipantRgb(name, isOut) {
  if (isOut) return [0, 128, 105];
  const palette = [
    [29, 78, 216],   // Royal Blue
    [124, 58, 237],  // Violet
    [180, 83, 9],    // Amber
    [190, 24, 93],   // Rose
    [15, 118, 110],  // Teal
    [67, 56, 202]    // Indigo
  ];
  const s = String(name || "");
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
  }
  return palette[Math.abs(hash) % palette.length];
}

function rgbToHex(rgb) {
  return rgb.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("").toUpperCase();
}

export function exportCsvReport(stats, chat, topWords = []) {
  const lines = [];
  const exportedAt = new Date().toISOString();
  const dateRange = stats.firstDate && stats.lastDate
    ? (stats.firstDate === stats.lastDate ? stats.firstDate : `${stats.firstDate} to ${stats.lastDate}`)
    : "N/A";

  lines.push(toCsvRow(["Section", "Metric / Label", "Value", "Share / Detail", "Extra 1", "Extra 2"]));
  lines.push(toCsvRow(["Summary", "Chat Name", chat.name, "", "", ""]));
  lines.push(toCsvRow(["Summary", "Exported At", exportedAt, "", "", ""]));
  lines.push(toCsvRow(["Summary", "Date Range", dateRange, `${stats.activeDays} active days`, "", ""]));
  lines.push(toCsvRow(["Summary", "Total Messages", stats.totalMessages, `${stats.systemMessages} system messages`, "", ""]));
  lines.push(toCsvRow(["Summary", "Total Media & Files", stats.media.total, "", "", ""]));
  lines.push(toCsvRow(["Summary", "Active Participants", stats.participants.length, "", "", ""]));
  lines.push(toCsvRow(["Summary", "Links Shared", stats.linksCount, "", "", ""]));
  lines.push(toCsvRow(["Summary", "Total Emoji Reactions", stats.reactionsCount, `Across ${stats.reactedMessagesCount} messages`, "", ""]));
  lines.push("");

  lines.push(toCsvRow(["Media Breakdown", "Category", "Count", "Share %"]));
  const mediaItems = [
    ["Images", stats.media.images],
    ["Videos", stats.media.videos],
    ["Voice Notes", stats.media.voiceNotes],
    ["Documents & Other", stats.media.documents]
  ];
  for (const [label, count] of mediaItems) {
    const share = stats.media.total > 0 ? ((count / stats.media.total) * 100).toFixed(1) + "%" : "0.0%";
    lines.push(toCsvRow(["Media", label, count, share]));
  }
  lines.push("");

  lines.push(toCsvRow(["Activity Timeline", "Date", "Messages", "Media & Files", "Active Senders"]));
  for (const d of stats.timeline || []) {
    lines.push(toCsvRow(["Timeline", d.date, d.count, d.mediaCount, d.participantsCount]));
  }
  lines.push("");

  lines.push(toCsvRow(["Top Participants", "Rank", "Participant", "Messages", "Share %", "Media Sent", "Reactions Given"]));
  (stats.participants || []).forEach((p, idx) => {
    lines.push(toCsvRow(["Participant", idx + 1, p.name, p.count, `${p.pct}%`, p.mediaCount, p.reactionsGiven]));
  });
  lines.push("");

  lines.push(toCsvRow(["Top Frequent Words", "Rank", "Word", "Occurrences", "Share %"]));
  topWords.forEach((w, idx) => {
    lines.push(toCsvRow(["Word", idx + 1, w.word, w.count, `${w.pct}%`]));
  });

  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const fileName = `${sanitizeFileSlug(chat.name)}-stats-report.csv`;

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return fileName;
}

// Rasterize live Recharts SVG for light-paper PDF embedding
function captureRechartsSvgToPng(chartHostEl) {
  return new Promise((resolve) => {
    try {
      if (!chartHostEl) return resolve(null);
      const svg = chartHostEl.querySelector(".recharts-wrapper svg");
      if (!svg) return resolve(null);
      const rect = svg.getBoundingClientRect();
      const width = Math.max(480, Math.round(rect.width || 620));
      const height = Math.max(190, Math.round(rect.height || 210));

      const clone = svg.cloneNode(true);
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", String(width));
      clone.setAttribute("height", String(height));
      if (!clone.getAttribute("viewBox")) {
        clone.setAttribute("viewBox", `0 0 ${width} ${height}`);
      }

      // Resolve CSS variables for crisp white-paper contrast
      let xml = new XMLSerializer().serializeToString(clone);
      xml = xml
        .replace(/var\(--border\)/g, "#d9dee2")
        .replace(/var\(--muted\)/g, "#54656f")
        .replace(/var\(--text\)/g, "#111b21")
        .replace(/var\(--panel\)/g, "#ffffff")
        .replace(/var\(--accent\)/g, "#008069")
        .replace(/var\(--surface-hover\)/g, "rgba(0,0,0,0.04)");

      const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      let settled = false;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        URL.revokeObjectURL(url);
        resolve(val);
      };
      const timer = setTimeout(() => finish(null), 2500);
      img.onload = () => {
        try {
          const scale = 2;
          const canvas = document.createElement("canvas");
          canvas.width = width * scale;
          canvas.height = height * scale;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.scale(scale, scale);
          ctx.drawImage(img, 0, 0, width, height);
          finish({ dataUrl: canvas.toDataURL("image/png"), width, height });
        } catch {
          finish(null);
        }
      };
      img.onerror = () => finish(null);
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

// Crisp fallback 2x retina Canvas renderer if SVG capture isn't available
function renderFallbackTimelinePng(timeline) {
  if (!timeline || timeline.length === 0) return null;
  const width = 640;
  const height = 220;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const pad = { top: 18, right: 20, bottom: 34, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxVal = Math.max(1, ...timeline.map((d) => d.count));

  // Horizontal gridlines + Y labels
  ctx.font = "11px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  const ticks = 4;
  for (let i = 0; i <= ticks; i++) {
    const val = Math.round((maxVal * i) / ticks);
    const y = pad.top + plotH - (plotH * i) / ticks;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = "#64748b";
    ctx.fillText(String(val), pad.left - 8, y);
  }

  // Bars or Area
  const n = timeline.length;
  const stepX = n > 1 ? plotW / (n - 1) : 0;
  const pts = timeline.map((d, i) => ({
    x: n > 1 ? pad.left + i * stepX : pad.left + plotW / 2,
    y: pad.top + plotH - (d.count / maxVal) * plotH,
    d
  }));

  if (n > 1) {
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    grad.addColorStop(0, "rgba(0, 128, 105, 0.30)");
    grad.addColorStop(1, "rgba(0, 128, 105, 0.02)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pad.top + plotH);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts[pts.length - 1].x, pad.top + plotH);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#008069";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }

  pts.forEach((p) => {
    ctx.fillStyle = "#008069";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // X labels (auto-skip for dense ranges)
  ctx.fillStyle = "#64748b";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const maxLabels = 8;
  const stride = Math.max(1, Math.ceil(n / maxLabels));
  pts.forEach((p, idx) => {
    if (idx % stride === 0 || idx === n - 1) {
      ctx.fillText(p.d.label || p.d.date, p.x, pad.top + plotH + 10);
    }
  });

  return { dataUrl: canvas.toDataURL("image/png"), width, height };
}

function fitPdfTextWithEllipsis(doc, text, maxWidthMm, fontSizePt, fontStyle) {
  const raw = String(text || "").trim() || "WhatsApp Chat";
  if (measureSmartPdfWidthMm(doc, raw, fontSizePt, fontStyle) <= maxWidthMm) {
    return raw;
  }
  const chars = Array.from(raw);
  let lo = 1;
  let hi = chars.length;
  let best = chars[0] || "";
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const candidate = `${chars.slice(0, mid).join("").trimEnd()}...`;
    if (measureSmartPdfWidthMm(doc, candidate, fontSizePt, fontStyle) <= maxWidthMm) {
      best = candidate;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

export async function exportPdfReport(stats, chat, topWords = [], chartHostEl = null, options = {}) {
  const signal = options && options.signal ? options.signal : null;
  throwIfAborted(signal, "Analytics PDF export cancelled.");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentW = pageW - margin * 2;
  let y = 0;

  const ensureSpace = (neededMm) => {
    if (y + neededMm > pageH - 18) {
      doc.addPage();
      y = 18;
      return true;
    }
    return false;
  };

  // Top emerald accent bar
  doc.setFillColor(0, 128, 105);
  doc.rect(0, 0, pageW, 3.5, "F");

  y = 15;
  const nowStr = new Date().toLocaleString();
  const generatedLabel = `Generated ${asciiSafe(nowStr)}`;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const generatedW = doc.getTextWidth(generatedLabel);
  doc.text(generatedLabel, pageW - margin, y, { align: "right" });

  const fittedTitle = fitPdfTextWithEllipsis(doc, chat.name || "WhatsApp Chat", Math.max(45, contentW - generatedW - 8), 17, "bold");
  drawSmartPdfLine(doc, fittedTitle, margin, y, {
    fontSize: 17,
    fontStyle: "bold",
    color: [17, 27, 33]
  });

  y += 5.5;
  const dateRange = stats.firstDate && stats.lastDate
    ? (stats.firstDate === stats.lastDate ? stats.firstDate : `${stats.firstDate} - ${stats.lastDate}`)
    : "No date range";
  doc.setFontSize(9.5);
  doc.setTextColor(84, 101, 111);
  doc.text(
    asciiSafe(`WhatsApp Chat Analytics Report  |  ${dateRange}  |  ${stats.activeDays} active ${stats.activeDays === 1 ? "day" : "days"}`),
    margin,
    y
  );

  // KPI Strip
  y += 7;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(217, 222, 226);
  doc.roundedRect(margin, y, contentW, 21, 2, 2, "FD");

  const kpis = [
    { label: "Total Messages", value: Number(stats.totalMessages).toLocaleString(), sub: stats.systemMessages ? `${stats.systemMessages} system` : "User messages" },
    { label: "Media & Files", value: Number(stats.media.total).toLocaleString(), sub: `${stats.media.images} img / ${stats.media.videos} vid / ${stats.media.voiceNotes} audio` },
    { label: "Participants", value: Number(stats.participants.length).toLocaleString(), sub: stats.participants[0] ? `Top: ${asciiSafe(stats.participants[0].name).slice(0, 14)}` : "None" },
    { label: "Emoji Reactions", value: Number(stats.reactionsCount).toLocaleString(), sub: `On ${stats.reactedMessagesCount} msgs` }
  ];
  const colW = contentW / 4;
  kpis.forEach((k, i) => {
    const x = margin + i * colW;
    if (i > 0) {
      doc.setDrawColor(226, 232, 240);
      doc.line(x, y + 3.5, x, y + 17.5);
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13.5);
    doc.setTextColor(17, 27, 33);
    doc.text(k.value, x + 4, y + 8.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(84, 101, 111);
    doc.text(k.label, x + 4, y + 13.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(120, 134, 145);
    doc.text(k.sub, x + 4, y + 17.5);
  });

  y += 28;

  // Activity Timeline Chart
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(17, 27, 33);
  doc.text("Activity Timeline (Messages by Date)", margin, y);

  if (stats.timeline && stats.timeline.length > 0) {
    const peak = stats.timeline.reduce((best, cur) => (cur.count > best.count ? cur : best), stats.timeline[0]);
    const avg = (stats.timeline.reduce((s, d) => s + d.count, 0) / stats.timeline.length).toFixed(1);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Peak: ${peak.date} (${peak.count} msgs)  |  Avg ${avg}/day`, pageW - margin, y, { align: "right" });

    y += 3.5;
    throwIfAborted(signal, "Analytics PDF export cancelled.");
    let chartImg = await captureRechartsSvgToPng(chartHostEl);
    throwIfAborted(signal, "Analytics PDF export cancelled.");
    if (!chartImg) chartImg = renderFallbackTimelinePng(stats.timeline);

    if (chartImg) {
      const targetH = Math.min(62, Math.round((chartImg.height / chartImg.width) * contentW));
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, contentW, targetH + 4, 2, 2, "S");
      doc.addImage(chartImg.dataUrl, "PNG", margin + 2, y + 2, contentW - 4, targetH);
      y += targetH + 10;
    } else {
      y += 6;
    }
  } else {
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("No dated activity available for this chat.", margin, y);
    y += 8;
  }

  // Media Breakdown
  ensureSpace(44);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(17, 27, 33);
  doc.text("Media Breakdown", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${stats.media.total} total items`, pageW - margin, y, { align: "right" });
  y += 5;

  const mediaRows = [
    { label: "Images", count: stats.media.images },
    { label: "Videos", count: stats.media.videos },
    { label: "Voice Notes", count: stats.media.voiceNotes },
    { label: "Documents & Other", count: stats.media.documents }
  ];
  const maxMedia = Math.max(1, ...mediaRows.map((r) => r.count));
  const barX = margin + 38;
  const barMaxW = contentW - 66;

  for (const r of mediaRows) {
    const share = stats.media.total > 0 ? Math.round((r.count / stats.media.total) * 100) : 0;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(r.label, margin, y + 3.2);

    doc.setFillColor(235, 240, 244);
    doc.roundedRect(barX, y + 0.8, barMaxW, 3.2, 1.2, 1.2, "F");
    if (r.count > 0) {
      const fillW = Math.max(2.5, (r.count / maxMedia) * barMaxW);
      doc.setFillColor(0, 128, 105);
      doc.roundedRect(barX, y + 0.8, fillW, 3.2, 1.2, 1.2, "F");
    }

    doc.setFont("helvetica", "bold");
    doc.setTextColor(17, 27, 33);
    doc.text(`${r.count} (${share}%)`, pageW - margin, y + 3.2, { align: "right" });
    y += 7;
  }

  y += 4;

  // Top Active Participants Breakdown Chart & Table
  const topChartList = (stats.participants || []).slice(0, 8);
  const participantPalette = [
    [0, 128, 105],   // Emerald
    [14, 165, 233],  // Sky
    [139, 92, 246],  // Violet
    [245, 158, 11],  // Amber
    [236, 72, 153],  // Pink
    [20, 184, 166],  // Teal
    [99, 102, 241],  // Indigo
    [239, 68, 68]    // Coral
  ];

  ensureSpace(topChartList.length > 0 ? Math.min(82, 26 + topChartList.length * 7.2) : 26);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(17, 27, 33);
  doc.text("Participant Breakdown", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${stats.participants.length} active ${stats.participants.length === 1 ? "participant" : "participants"}`, pageW - margin, y, { align: "right" });
  y += 4.5;

  if (topChartList.length > 0 && stats.totalMessages > 0) {
    // Proportional stacked share bar across top participants
    let segX = margin;
    const totalW = contentW;
    doc.setFillColor(226, 232, 240);
    doc.roundedRect(margin, y, totalW, 4.2, 1.5, 1.5, "F");
    topChartList.forEach((p, idx) => {
      const ratio = p.count / stats.totalMessages;
      const segW = Math.max(0, ratio * totalW);
      if (segW < 0.6) return;
      const [r, g, b] = participantPalette[idx % participantPalette.length];
      doc.setFillColor(r, g, b);
      doc.rect(segX, y, Math.min(segW, margin + totalW - segX), 4.2, "F");
      segX += segW;
    });
    y += 7.5;

    // Horizontal participant breakdown bar chart (top 8)
    const maxPCount = Math.max(1, topChartList[0].count || 1);
    const pBarX = margin + 42;
    const pBarMaxW = contentW - 72;

    topChartList.forEach((p, idx) => {
      ensureSpace(7.5);
      const [r, g, b] = participantPalette[idx % participantPalette.length];
      doc.setFillColor(r, g, b);
      doc.circle(margin + 1.8, y + 2.2, 1.4, "F");

      drawSmartPdfLine(doc, String(p.name || "").slice(0, 20), margin + 5, y + 3.1, {
        fontSize: 8.3,
        fontStyle: "bold",
        color: [30, 41, 59]
      });

      doc.setFillColor(235, 240, 244);
      doc.roundedRect(pBarX, y + 0.7, pBarMaxW, 3.2, 1.2, 1.2, "F");
      if (p.count > 0) {
        const fillW = Math.max(2.5, (p.count / maxPCount) * pBarMaxW);
        doc.setFillColor(r, g, b);
        doc.roundedRect(pBarX, y + 0.7, fillW, 3.2, 1.2, 1.2, "F");
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(17, 27, 33);
      doc.text(`${Number(p.count).toLocaleString()} (${p.pct}%)`, pageW - margin, y + 3.1, { align: "right" });
      y += 6.6;
    });
    y += 3.5;
  }

  ensureSpace(20);
  const drawParticipantHeader = () => {
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentW, 6.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text("Rank", margin + 2, y + 4.4);
    doc.text("Participant", margin + 15, y + 4.4);
    doc.text("Messages", margin + 106, y + 4.4, { align: "right" });
    doc.text("Share", margin + 126, y + 4.4, { align: "right" });
    doc.text("Media", margin + 148, y + 4.4, { align: "right" });
    doc.text("Reactions", pageW - margin - 2, y + 4.4, { align: "right" });
    y += 7;
  };

  drawParticipantHeader();
  const topList = (stats.participants || []).slice(0, 40);
  topList.forEach((p, idx) => {
    if (ensureSpace(7)) drawParticipantHeader();
    if (idx % 2 === 1) {
      doc.setFillColor(250, 251, 252);
      doc.rect(margin, y - 0.5, contentW, 6.2, "F");
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`#${idx + 1}`, margin + 2, y + 3.8);
    drawSmartPdfLine(doc, String(p.name || "").slice(0, 36), margin + 15, y + 3.8, {
      fontSize: 8.5,
      fontStyle: "bold",
      color: [17, 27, 33]
    });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(17, 27, 33);
    doc.text(Number(p.count).toLocaleString(), margin + 106, y + 3.8, { align: "right" });
    doc.text(`${p.pct}%`, margin + 126, y + 3.8, { align: "right" });
    doc.text(Number(p.mediaCount).toLocaleString(), margin + 148, y + 3.8, { align: "right" });
    doc.text(Number(p.reactionsGiven).toLocaleString(), pageW - margin - 2, y + 3.8, { align: "right" });
    y += 6.2;
  });

  // Top Frequent Words Section
  if (topWords && topWords.length > 0) {
    y += 6;
    ensureSpace(34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(17, 27, 33);
    doc.text("Top Frequent Words", margin, y);
    y += 5;

    const shownWords = topWords.slice(0, 16);
    const half = Math.ceil(shownWords.length / 2);
    const halfW = (contentW - 8) / 2;

    for (let i = 0; i < half; i++) {
      ensureSpace(6.5);
      const leftItem = shownWords[i];
      const rightItem = shownWords[i + half];
      [
        { item: leftItem, idx: i, x: margin },
        { item: rightItem, idx: i + half, x: margin + halfW + 8 }
      ].forEach(({ item, idx, x }) => {
        if (!item) return;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`#${idx + 1}`, x, y + 3.2);
        drawSmartPdfLine(doc, String(item.word || "").slice(0, 22), x + 9, y + 3.2, {
          fontSize: 8.5,
          fontStyle: "bold",
          color: [17, 27, 33]
        });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        doc.text(`${item.count} (${item.pct}%)`, x + halfW, y + 3.2, { align: "right" });
        doc.setDrawColor(235, 240, 244);
        doc.line(x, y + 4.8, x + halfW, y + 4.8);
      });
      y += 6;
    }
  }

  // Page footers
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 134, 145);
    doc.text("WhatsApp Chat Viewer  |  Generated locally in your browser (zero server uploads)", margin, pageH - 7.5);
    doc.text(`Page ${p} of ${pageCount}`, pageW - margin, pageH - 7.5, { align: "right" });
  }

  throwIfAborted(signal, "Analytics PDF export cancelled.");
  const fileName = `${sanitizeFileSlug(chat.name)}-stats-report.pdf`;
  if (options.download !== false && typeof document !== "undefined") {
    doc.save(fileName);
  }
  return fileName;
}

function paintWhatsAppPdfPageBg(doc, pageW, pageH) {
  // Signature warm WhatsApp cream wallpaper
  doc.setFillColor(239, 234, 226);
  doc.rect(0, 0, pageW, pageH, "F");
}

function getMediaBadgeColors(kindLabel) {
  const k = String(kindLabel || "").toLowerCase();
  if (k.includes("photo") || k.includes("image")) return { tag: "PHOTO", bg: [0, 128, 105] };
  if (k.includes("video")) return { tag: "VIDEO", bg: [14, 116, 144] };
  if (k.includes("voice") || k.includes("audio")) return { tag: "VOICE", bg: [109, 40, 217] };
  return { tag: "FILE", bg: [71, 85, 105] };
}

async function buildSingleTranscriptPdfVolume(chatName, items, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "PDF export cancelled.");
  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const includeMeta = options.includeMeta !== false;
  const evidenceLog = Boolean(options.evidenceLog);
  const scopeLabel = options.scopeLabel || (evidenceLog ? "Evidence & Court Log Transcript" : "WhatsApp Chat Archive");
  const startUserSeq = Number(options.startUserSeq || 0);
  const startSysSeq = Number(options.startSysSeq || 0);
  const volumeTitleSuffix = options.volumeLabel ? `  |  ${options.volumeLabel}` : "";

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentW = pageW - margin * 2;
  const topResetY = 14;
  const footerGuardY = pageH - 16;
  let y = 0;
  let imgSeq = 0;

  paintWhatsAppPdfPageBg(doc, pageW, pageH);

  const addStyledPage = () => {
    doc.addPage();
    paintWhatsAppPdfPageBg(doc, pageW, pageH);
    y = topResetY;
  };

  const ensureSpace = (neededMm) => {
    if (y + neededMm > footerGuardY) {
      addStyledPage();
      return true;
    }
    return false;
  };

  // Signature WhatsApp Emerald Top Header Banner (Page 1)
  doc.setFillColor(0, 128, 105);
  doc.rect(0, 0, pageW, 25, "F");

  y = 10.5;
  const nowStr = new Date().toLocaleString();
  const generatedLabel = `Generated ${asciiSafe(nowStr)}`;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(217, 253, 211);
  const generatedW = doc.getTextWidth(generatedLabel);
  doc.text(generatedLabel, pageW - margin, y, { align: "right" });

  const fittedBannerTitle = fitPdfTextWithEllipsis(doc, chatName, Math.max(48, contentW - generatedW - 8), 15.5, "bold");
  drawSmartPdfLine(doc, fittedBannerTitle, margin, y, {
    fontSize: 15.5,
    fontStyle: "bold",
    color: [255, 255, 255]
  });

  y += 5.5;
  const userMsgs = items.filter((i) => !i.system);
  const dates = items.map((i) => i.date).filter(Boolean);
  const spanLabel = dates.length > 1 && dates[0] !== dates[dates.length - 1]
    ? `${dates[0]} to ${dates[dates.length - 1]}`
    : (dates[0] || "All dates");

  drawSmartPdfLine(doc, `${scopeLabel}${volumeTitleSuffix}  |  ${spanLabel}`, margin, y, {
    fontSize: 8.8,
    fontStyle: "normal",
    color: [230, 247, 243]
  });

  // Compact white KPI summary bar below WhatsApp top bar
  y = 28.5;
  const uniqueSenders = new Set(userMsgs.map((x) => x.sender).filter(Boolean)).size;
  const attachCount = userMsgs.filter((x) => Boolean(x.attachmentName)).length;
  const embeddedImgCount = userMsgs.filter((x) => Boolean(x.imageDataUrl && x.imageDataUrl.startsWith("data:image/"))).length;
  const starredCount = userMsgs.filter((x) => Boolean(x.starred)).length;

  const kpis = [
    { label: "MESSAGES", value: Number(userMsgs.length).toLocaleString() },
    { label: "PARTICIPANTS", value: Number(uniqueSenders).toLocaleString() },
    { label: embeddedImgCount > 0 ? "PHOTOS EMBEDDED" : "MEDIA & FILES", value: embeddedImgCount > 0 ? `${embeddedImgCount} / ${attachCount}` : Number(attachCount).toLocaleString() },
    { label: "STARRED", value: Number(starredCount).toLocaleString() }
  ];
  const cardGap = 3;
  const cardW = (contentW - cardGap * 3) / 4;
  const cardH = 13.5;

  kpis.forEach((k, idx) => {
    const x = margin + idx * (cardW + cardGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(217, 222, 226);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, y, cardW, cardH, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.8);
    doc.setTextColor(0, 128, 105);
    doc.text(k.value, x + 3.2, y + 6.5);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.2);
    doc.setTextColor(100, 116, 139);
    doc.text(k.label, x + 3.2, y + 11.1);
  });

  y += cardH + 6.5;

  let lastDate = "";
  let userSeq = startUserSeq;
  let sysSeq = startSysSeq;
  const lineHeight = 4.25;
  const maxBubbleW = contentW * 0.72;
  const padX = 3.6;
  let lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    const dateStr = (item.date || "").trim() || "Undated";
    if (dateStr !== lastDate) {
      lastDate = dateStr;
      ensureSpace(26);
      const pillW = Math.min(contentW * 0.65, Math.max(28, measureSmartPdfWidthMm(doc, dateStr, 8, "bold") + 10));
      const pillX = pageW / 2 - pillW / 2;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(217, 222, 226);
      doc.setLineWidth(0.25);
      doc.roundedRect(pillX, y, pillW, 5.8, 2.2, 2.2, "FD");
      drawSmartPdfLine(doc, dateStr, pageW / 2, y + 4.0, {
        fontSize: 8,
        fontStyle: "bold",
        color: [84, 101, 111],
        align: "center"
      });
      y += 8.2;
    }

    if (item.system) {
      sysSeq++;
      const sysPrefix = evidenceLog ? `[SYS #${String(sysSeq).padStart(4, "0")}] ` : "";
      const sysRaw = `${sysPrefix}${item.time ? `${item.time} - ` : ""}${String(item.text || "").trim() || "System notice"}`;
      const sysLines = wrapSmartPdfLines(doc, sysRaw, contentW * 0.78, 7.8, "italic");
      const boxH = Math.max(6, sysLines.length * 3.8 + 2.8);
      ensureSpace(boxH + 3);
      let maxSysLineW = 24;
      for (const sLine of sysLines) {
        maxSysLineW = Math.max(maxSysLineW, measureSmartPdfWidthMm(doc, sLine.text, 7.8, "italic"));
      }
      const boxW = Math.min(contentW * 0.86, maxSysLineW + 10);
      const boxX = pageW / 2 - boxW / 2;
      doc.setFillColor(255, 245, 196);
      doc.setDrawColor(232, 217, 152);
      doc.setLineWidth(0.22);
      doc.roundedRect(boxX, y, boxW, boxH, 2.2, 2.2, "FD");
      let sy = y + 4.0;
      for (const sLine of sysLines) {
        drawSmartPdfLine(doc, sLine, pageW / 2, sy, {
          fontSize: 7.8,
          fontStyle: "italic",
          color: [84, 101, 111],
          align: "center"
        });
        sy += 3.8;
      }
      y += boxH + 2.8;
    } else {
      userSeq++;
      const isOut = Boolean(item.isOut);
      const senderStr = String(item.sender || "Unknown");
      const timeStr = normalizePunct(String(item.time || "")).trim();
      const evPrefix = evidenceLog ? `#${String(userSeq).padStart(4, "0")}  ` : "";
      const showSender = !isOut || evidenceLog;
      const senderHeaderText = `${evPrefix}${senderStr}`;

      const bodyStr = String(item.text || "").trim();
      const wrappedLines = bodyStr ? wrapSmartPdfLines(doc, bodyStr, maxBubbleW - padX * 2, 9.0, "normal") : [];
      const hasAtt = Boolean(item.attachmentName);
      const hasDataImg = Boolean(item.imageDataUrl && typeof item.imageDataUrl === "string" && item.imageDataUrl.startsWith("data:image/"));

      const reactSummary = includeMeta && Array.isArray(item.reactions) && item.reactions.length
        ? item.reactions.map((r) => `${r.emoji}${r.sender ? ` (${r.sender})` : ""}`).join(" ")
        : "";
      const starMark = includeMeta && item.starred ? "* " : "";
      const editedMark = includeMeta && item.edited ? "Edited | " : "";

      // Calculate exact image draw geometry
      let imgDrawW = 0;
      let imgDrawH = 0;
      if (hasDataImg) {
        const srcW = Number(item.imageWidth) || 600;
        const srcH = Number(item.imageHeight) || 420;
        const maxImgW = Math.min(72, maxBubbleW - padX * 2);
        const maxImgH = 54;
        const ratio = srcW / Math.max(1, srcH);
        imgDrawW = maxImgW;
        imgDrawH = imgDrawW / ratio;
        if (imgDrawH > maxImgH) {
          imgDrawH = maxImgH;
          imgDrawW = imgDrawH * ratio;
        }
        imgDrawW = Math.max(24, imgDrawW);
        imgDrawH = Math.max(18, imgDrawH);
      }

      // Compute dynamic bubble width based on content
      let neededInnerW = Math.max(24, measureSmartPdfWidthMm(doc, `${starMark}${editedMark}${timeStr}`, 7.3, "normal") + (isOut ? 7 : 2));
      if (showSender) {
        neededInnerW = Math.max(neededInnerW, measureSmartPdfWidthMm(doc, senderHeaderText, 8.6, "bold"));
      }
      if (hasDataImg) {
        neededInnerW = Math.max(neededInnerW, imgDrawW);
      }
      if (hasAtt) {
        const attPreview = `[${item.attachmentKind || "File"}] ${String(item.attachmentName || "").slice(0, 46)}${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`;
        neededInnerW = Math.max(neededInnerW, Math.min(maxBubbleW - padX * 2, measureSmartPdfWidthMm(doc, attPreview, 7.8, "bold") + 12));
      }
      for (const ln of wrappedLines) {
        if (ln.text) {
          neededInnerW = Math.max(neededInnerW, measureSmartPdfWidthMm(doc, ln.text, 9.0, "normal"));
        }
      }
      const bubbleW = Math.min(maxBubbleW, Math.max(36, neededInnerW + padX * 2));
      const bubbleX = isOut ? (pageW - margin - 2 - bubbleW) : (margin + 2);

      // Compute bubble vertical height
      const headerH = showSender ? 5.0 : 0.6;
      const imgBlockH = hasDataImg ? (imgDrawH + 2.2) : 0;
      const attCardH = hasAtt ? (hasDataImg ? 5.2 : 10.2) : 0;
      let bodyBlockH = 0;
      for (const ln of wrappedLines) {
        bodyBlockH += ln.text ? lineHeight : 2.5;
      }
      if (wrappedLines.length > 0) bodyBlockH += 1.0;
      const footerH = 4.2;
      const totalBubbleH = 2.4 + headerH + imgBlockH + attCardH + bodyBlockH + footerH + 1.4;
      const maxSinglePageH = footerGuardY - topResetY - 4;

      const drawBubbleShell = (bx, by, bw, bh, outgoing) => {
        if (outgoing) {
          doc.setFillColor(217, 253, 211);
          doc.setDrawColor(186, 231, 180);
        } else {
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(217, 222, 226);
        }
        doc.setLineWidth(0.25);
        doc.roundedRect(bx, by, bw, bh, 2.4, 2.4, "FD");
        // Subtle top speech tail matching WhatsApp Web bubbles
        if (outgoing) {
          doc.setFillColor(217, 253, 211);
          doc.triangle(bx + bw - 1.5, by + 0.1, bx + bw + 2.2, by + 0.1, bx + bw - 0.5, by + 3.4, "F");
        } else {
          doc.setFillColor(255, 255, 255);
          doc.triangle(bx + 1.5, by + 0.1, bx - 2.2, by + 0.1, bx + 0.5, by + 3.4, "F");
        }
      };

      const drawVectorTicks = (tx, ty) => {
        doc.setDrawColor(0, 150, 136);
        doc.setLineWidth(0.35);
        // First tick
        doc.line(tx - 3.6, ty - 0.7, tx - 2.7, ty + 0.2);
        doc.line(tx - 2.7, ty + 0.2, tx - 1.2, ty - 1.6);
        // Second tick
        doc.line(tx - 2.1, ty - 0.7, tx - 1.2, ty + 0.2);
        doc.line(tx - 1.2, ty + 0.2, tx + 0.3, ty - 1.6);
      };

      if (totalBubbleH <= maxSinglePageH) {
        ensureSpace(totalBubbleH + (reactSummary ? 5.5 : 2.2));
        drawBubbleShell(bubbleX, y, bubbleW, totalBubbleH, isOut);

        let cy = y + 2.4;
        if (showSender) {
          const accentRgb = getParticipantRgb(senderStr, isOut);
          drawSmartPdfLine(doc, senderHeaderText, bubbleX + padX, cy + 3.1, {
            fontSize: 8.6,
            fontStyle: "bold",
            color: accentRgb
          });
          cy += 5.0;
        } else {
          cy += 0.6;
        }

        if (hasDataImg) {
          const imgX = bubbleX + padX;
          try {
            const fmt = item.imageDataUrl.includes("image/png") ? "PNG" : "JPEG";
            doc.addImage(item.imageDataUrl, fmt, imgX, cy, imgDrawW, imgDrawH, `ph_${++imgSeq}`, "FAST");
            doc.setDrawColor(210, 218, 224);
            doc.setLineWidth(0.2);
            doc.rect(imgX, cy, imgDrawW, imgDrawH, "S");
          } catch {
            // Skip unreadable image bytes silently; filename card below still renders
          }
          cy += imgDrawH + 2.2;
        }

        if (hasAtt) {
          const kindLabel = item.attachmentKind || "Attachment";
          const attLabel = `${item.attachmentName}${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`;
          if (hasDataImg) {
            drawSmartPdfLine(doc, attLabel.slice(0, 56), bubbleX + padX, cy + 3.2, {
              fontSize: 7.4,
              fontStyle: "normal",
              color: [84, 101, 111]
            });
            cy += 5.2;
          } else {
            const badge = getMediaBadgeColors(kindLabel);
            const cardW2 = bubbleW - padX * 2;
            doc.setFillColor(isOut ? 198 : 240, isOut ? 242 : 242, isOut ? 193 : 245);
            doc.roundedRect(bubbleX + padX, cy, cardW2, 8.6, 1.4, 1.4, "F");
            doc.setFillColor(badge.bg[0], badge.bg[1], badge.bg[2]);
            doc.roundedRect(bubbleX + padX + 1.5, cy + 1.7, 11.5, 5.2, 1.0, 1.0, "F");
            doc.setFont("helvetica", "bold");
            doc.setFontSize(6.1);
            doc.setTextColor(255, 255, 255);
            doc.text(badge.tag, bubbleX + padX + 7.25, cy + 5.1, { align: "center" });

            drawSmartPdfLine(doc, String(item.attachmentName || "").slice(0, 48), bubbleX + padX + 14.8, cy + 4.1, {
              fontSize: 7.8,
              fontStyle: "bold",
              color: [17, 27, 33]
            });
            doc.setFont("helvetica", "normal");
            doc.setFontSize(6.8);
            doc.setTextColor(84, 101, 111);
            doc.text(asciiSafe(`${kindLabel}${item.attachmentSize ? ` · ${item.attachmentSize}` : ""}`), bubbleX + padX + 14.8, cy + 7.3);
            cy += 10.2;
          }
        }

        for (const ln of wrappedLines) {
          if (ln.text) {
            drawSmartPdfLine(doc, ln, bubbleX + padX, cy + 3.1, {
              fontSize: 9.0,
              fontStyle: "normal",
              color: [17, 27, 33]
            });
          }
          cy += ln.text ? lineHeight : 2.5;
        }
        if (wrappedLines.length > 0) cy += 1.0;

        // Bottom-right time + star + edited + WhatsApp ticks inside bubble
        const rightFootX = bubbleX + bubbleW - padX - (isOut ? 4.8 : 0);
        const footBaselineY = y + totalBubbleH - 2.3;
        const metaText = evidenceLog ? `${dateStr} ${timeStr}`.trim() : timeStr;
        if (metaText || starMark || editedMark) {
          doc.setFont("helvetica", "normal");
          doc.setFontSize(7.1);
          doc.setTextColor(102, 119, 129);
          doc.text(asciiSafe(`${starMark}${editedMark}${metaText}`), rightFootX, footBaselineY, { align: "right" });
        }
        if (isOut) {
          drawVectorTicks(bubbleX + bubbleW - padX - 0.6, footBaselineY - 0.4);
        }

        y += totalBubbleH;

        if (reactSummary) {
          const rxW = Math.min(maxBubbleW, Math.max(12, measureSmartPdfWidthMm(doc, reactSummary, 7.5, "normal") + 6));
          const rawRxX = isOut ? (bubbleX + bubbleW - rxW - 2) : (bubbleX + 2);
          const rxX = Math.max(margin + 2, Math.min(pageW - margin - 2 - rxW, rawRxX));
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(217, 222, 226);
          doc.setLineWidth(0.2);
          doc.roundedRect(rxX, y - 1.3, rxW, 4.4, 2.0, 2.0, "FD");
          drawSmartPdfLine(doc, reactSummary, rxX + rxW / 2, y + 1.8, {
            fontSize: 7.5,
            fontStyle: "normal",
            color: [30, 41, 59],
            align: "center"
          });
          y += 4.3;
        } else {
          y += 2.2;
        }
      } else {
        // Multi-page fallback for giant essay-length single messages
        ensureSpace(16);
        const accentRgb = getParticipantRgb(senderStr, isOut);
        doc.setFillColor(isOut ? 217 : 255, isOut ? 253 : 255, isOut ? 211 : 255);
        doc.setDrawColor(217, 222, 226);
        doc.roundedRect(bubbleX, y, bubbleW, 8.5, 2, 2, "FD");
        const headerMeta = [starMark ? "Starred" : "", editedMark ? "Edited" : "", timeStr].filter(Boolean).join(" | ");
        drawSmartPdfLine(doc, `${senderHeaderText}${headerMeta ? `  (${headerMeta})` : ""}`, bubbleX + padX, y + 5.5, {
          fontSize: 8.6,
          fontStyle: "bold",
          color: accentRgb
        });
        y += 10;
        if (hasAtt) {
          ensureSpace(6);
          const attLabel = `[${item.attachmentKind || "Attachment"}] ${item.attachmentName}${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`;
          drawSmartPdfLine(doc, attLabel.slice(0, 68), bubbleX + padX, y + 3.2, {
            fontSize: 7.8,
            fontStyle: "bold",
            color: [0, 128, 105]
          });
          y += 5.2;
        }
        for (const ln of wrappedLines) {
          ensureSpace(lineHeight + 1.5);
          if (ln.text) {
            drawSmartPdfLine(doc, ln, bubbleX + padX, y + 3.1, {
              fontSize: 9.0,
              fontStyle: "normal",
              color: [17, 27, 33]
            });
          }
          y += ln.text ? lineHeight : 2.5;
        }
        if (reactSummary) {
          ensureSpace(5.5);
          drawSmartPdfLine(doc, `Reactions: ${reactSummary}`, bubbleX + padX, y + 3.0, {
            fontSize: 7.6,
            fontStyle: "italic",
            color: [84, 101, 111]
          });
          y += 4.6;
        }
        y += 3;
      }
    }

    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (idx > 0 && (idx % 60 === 0 || nowMs - lastYieldAt >= 28)) {
      throwIfAborted(signal, "PDF export cancelled.");
      if (onProgress) {
        onProgress({ processed: idx, total: items.length, percent: Math.round((idx / items.length) * 90) });
      }
      await yieldFrame();
      throwIfAborted(signal, "PDF export cancelled.");
      lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
    }
  }

  throwIfAborted(signal, "PDF export cancelled.");
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(212, 206, 196);
    doc.setLineWidth(0.25);
    doc.line(margin, pageH - 11.5, pageW - margin, pageH - 11.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(102, 119, 129);
    doc.text(`WhatsApp Chat Viewer  |  ${asciiSafe(scopeLabel)}${asciiSafe(volumeTitleSuffix)}`, margin, pageH - 7);
    doc.text(`Page ${p} of ${pageCount}`, pageW - margin, pageH - 7, { align: "right" });
  }

  throwIfAborted(signal, "PDF export cancelled.");
  const buffer = doc.output("arraybuffer");
  return {
    buffer,
    pageCount,
    itemCount: userMsgs.length
  };
}

function estimateSafeMaxItemsPerPdf(items) {
  let heavyLines = 0;
  let embeddedImages = 0;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (hasNonLatin1(it.sender || "") || hasNonLatin1(it.text || "")) {
      heavyLines++;
    }
    if (it.imageDataUrl && typeof it.imageDataUrl === "string" && it.imageDataUrl.startsWith("data:image/")) {
      embeddedImages++;
    }
  }
  const heavyRatio = items.length > 0 ? heavyLines / items.length : 0;
  if (embeddedImages > 140) {
    // Spread photo-heavy chats across safe volumes so JPEG base64 never exhausts jsPDF string limits
    return Math.max(150, Math.floor((140 / embeddedImages) * items.length));
  }
  if (heavyRatio > 0.35) return 2200;
  if (heavyRatio > 0.1) return 3800;
  return 6500;
}

async function buildSafePdfVolumesRecursive(chatName, items, options, depth = 0) {
  throwIfAborted(options && options.signal, "PDF export cancelled.");
  try {
    const vol = await buildSingleTranscriptPdfVolume(chatName, items, options);
    return [{ ...vol, startIdx: options.startUserSeq || 0 }];
  } catch (err) {
    if (err && err.name === "AbortError") throw err;
    const msg = String((err && err.message) || err || "");
    const isMemOrString = err instanceof RangeError || /invalid string length|out of memory|allocation/i.test(msg);
    if (!isMemOrString || items.length <= 80 || depth >= 7) {
      throw err;
    }
    const mid = Math.floor(items.length / 2);
    const leftItems = items.slice(0, mid);
    const rightItems = items.slice(mid);
    const leftUserCount = leftItems.filter((i) => !i.system).length;
    const leftSysCount = leftItems.length - leftUserCount;
    const leftVols = await buildSafePdfVolumesRecursive(chatName, leftItems, {
      ...options,
      onProgress: null
    }, depth + 1);
    const rightVols = await buildSafePdfVolumesRecursive(chatName, rightItems, {
      ...options,
      startUserSeq: Number(options.startUserSeq || 0) + leftUserCount,
      startSysSeq: Number(options.startSysSeq || 0) + leftSysCount,
      onProgress: null
    }, depth + 1);
    return [...leftVols, ...rightVols];
  }
}

/**
 * Generates a cleanly formatted start-to-end PDF transcript of the chat
 * with normalized invisible characters, compressed vector text, cached Unicode/emoji lines,
 * and automatic multi-volume ZIP splitting so huge chats never hit Invalid string length.
 */
export async function exportFullChatPdf(chatMeta, transcriptItems, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "PDF export cancelled.");
  const items = Array.isArray(transcriptItems) ? transcriptItems : [];
  if (items.length === 0) {
    throw new Error("No messages available to export.");
  }

  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const includeMeta = options.includeMeta !== false;
  const evidenceLog = Boolean(options.evidenceLog);
  const scopeLabel = options.scopeLabel || (evidenceLog ? "Evidence & Court Log Transcript" : "Complete Chat Transcript");
  const scopeSuffix = options.scopeSuffix ? `-${sanitizeFileSlug(options.scopeSuffix)}` : "";
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");
  const slug = sanitizeFileSlug(chatName);

  const safeBatchSize = estimateSafeMaxItemsPerPdf(items);
  let volumes = [];

  if (items.length <= safeBatchSize) {
    volumes = await buildSafePdfVolumesRecursive(chatName, items, {
      includeMeta,
      evidenceLog,
      scopeLabel,
      onProgress,
      signal
    });
  } else {
    const chunkCount = Math.ceil(items.length / safeBatchSize);
    let userOffset = 0;
    let sysOffset = 0;
    for (let c = 0; c < chunkCount; c++) {
      throwIfAborted(signal, "PDF export cancelled.");
      const slice = items.slice(c * safeBatchSize, (c + 1) * safeBatchSize);
      const subVols = await buildSafePdfVolumesRecursive(chatName, slice, {
        includeMeta,
        evidenceLog,
        scopeLabel,
        startUserSeq: userOffset,
        startSysSeq: sysOffset,
        volumeLabel: `Part ${c + 1} of ${chunkCount}`,
        onProgress: null,
        signal
      });
      volumes.push(...subVols);
      const uInSlice = slice.filter((i) => !i.system).length;
      userOffset += uInSlice;
      sysOffset += slice.length - uInSlice;
      if (onProgress) {
        onProgress({ processed: Math.min(items.length, (c + 1) * safeBatchSize), total: items.length, percent: Math.round(((c + 1) / chunkCount) * 90) });
      }
      await yieldFrame();
      throwIfAborted(signal, "PDF export cancelled.");
    }
  }

  throwIfAborted(signal, "PDF export cancelled.");
  const totalPages = volumes.reduce((acc, v) => acc + v.pageCount, 0);
  const totalUserCount = items.filter((i) => !i.system).length;

  if (volumes.length === 1) {
    const fileName = `${slug}${scopeSuffix}-full-chat.pdf`;
    const blob = new Blob([volumes[0].buffer], { type: "application/pdf" });
    throwIfAborted(signal, "PDF export cancelled.");
    if (options.download !== false && typeof document !== "undefined") {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    if (onProgress) {
      onProgress({ processed: items.length, total: items.length, percent: 100 });
    }
    return {
      fileName,
      pageCount: totalPages,
      itemCount: totalUserCount,
      volumeCount: 1,
      isZipBundle: false,
      outputBytes: blob.size
    };
  }

  // Ultra-large chat: bundle numbered PDF volumes cleanly into a single ZIP archive
  const zip = new JSZip();
  volumes.forEach((v, idx) => {
    const partName = `${slug}${scopeSuffix}-part-${String(idx + 1).padStart(2, "0")}-of-${String(volumes.length).padStart(2, "0")}.pdf`;
    zip.file(partName, v.buffer);
  });
  const zipBlob = await zip.generateAsync({ type: "blob", compression: "STORE" }, (meta) => {
    throwIfAborted(signal, "PDF export cancelled.");
    if (onProgress) {
      onProgress({ processed: items.length, total: items.length, percent: 90 + Math.round((meta.percent || 0) * 0.1) });
    }
  });
  throwIfAborted(signal, "PDF export cancelled.");
  const zipFileName = `${slug}${scopeSuffix}-full-chat-pdfs.zip`;
  if (options.download !== false && typeof document !== "undefined") {
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = zipFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  if (onProgress) {
    onProgress({ processed: items.length, total: items.length, percent: 100 });
  }
  return {
    fileName: zipFileName,
    pageCount: totalPages,
    itemCount: totalUserCount,
    volumeCount: volumes.length,
    isZipBundle: true,
    outputBytes: zipBlob.size
  };
}

function buildDocxParagraphXml(runsXml, options = {}) {
  const spacingBefore = options.before != null ? options.before : 0;
  const spacingAfter = options.after != null ? options.after : 60;
  const line = options.line != null ? options.line : 260;
  const pStyle = options.style ? `<w:pStyle w:val="${options.style}"/>` : "";
  const jc = options.align ? `<w:jc w:val="${options.align}"/>` : "";
  const shd = options.shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${options.shading}"/>` : "";
  const bdr = options.leftBorderColor
    ? `<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="${options.leftBorderColor}"/></w:pBdr>`
    : (options.bottomBorderColor ? `<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="4" w:color="${options.bottomBorderColor}"/></w:pBdr>` : "");
  const ind = options.indentLeft != null ? `<w:ind w:left="${options.indentLeft}"/>` : "";
  const keepNext = options.keepNext ? "<w:keepNext/>" : "";
  const keepLines = options.keepLines ? "<w:keepLines/>" : "";

  return `<w:p><w:pPr>${pStyle}${keepNext}${keepLines}${bdr}${shd}<w:spacing w:before="${spacingBefore}" w:after="${spacingAfter}" w:line="${line}" w:lineRule="auto"/>${ind}${jc}</w:pPr>${runsXml}</w:p>`;
}

function buildDocxRunXml(text, options = {}) {
  const safe = escapeXml(text);
  const bold = options.bold ? "<w:b/>" : "";
  const italic = options.italic ? "<w:i/>" : "";
  const color = options.color ? `<w:color w:val="${options.color}"/>` : "";
  const sz = options.sizeHalfPt ? `<w:sz w:val="${options.sizeHalfPt}"/><w:szCs w:val="${options.sizeHalfPt}"/>` : "";
  const font = `<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>`;
  const rPr = `<w:rPr>${font}${bold}${italic}${color}${sz}</w:rPr>`;
  const lines = safe.split("\n");
  const inner = lines.map((part, i) => `${i > 0 ? "<w:br/>" : ""}<w:t xml:space="preserve">${part}</w:t>`).join("");
  return `<w:r>${rPr}${inner}</w:r>`;
}

/**
 * Generates OOXML parts for a complete, cleanly formatted Microsoft Word (.docx) transcript.
 * Exported so both exportChatDocx and verification suites can validate XML well-formedness.
 */
function decodeDataUrlBytes(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") return null;
  const m = dataUrl.match(/^data:image\/(jpe?g|png);base64,(.+)$/i);
  if (!m) return null;
  const ext = m[1].toLowerCase().startsWith("png") ? "png" : "jpg";
  try {
    const binStr = atob(m[2]);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return { ext, bytes };
  } catch {
    return null;
  }
}

function buildDocxInlineImageParagraph(rId, imgId, name, cxEmu, cyEmu) {
  const safeName = escapeXml(name || `photo_${imgId}.jpg`);
  return `<w:p><w:pPr><w:spacing w:before="20" w:after="60"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cxEmu}" cy="${cyEmu}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${imgId}" name="${safeName}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${imgId}" name="${safeName}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cxEmu}" cy="${cyEmu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

/**
 * Generates OOXML parts for an authentic WhatsApp-styled Microsoft Word (.docx) transcript
 * with cream wallpaper (#EFEAE2), left/right speech bubble cards (#FFFFFF / #D9FDD3),
 * and real embedded photos inside word/media/.
 */
export async function buildChatDocxParts(chatMeta, transcriptItems, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "Word document export cancelled.");
  const items = Array.isArray(transcriptItems) ? transcriptItems : [];
  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const includeMeta = options.includeMeta !== false;
  const isStarredMode = options.mode === "starred";
  const scopeLabel = options.scopeLabel || (isStarredMode ? "Starred & Bookmarked Messages" : "WhatsApp Chat Archive");
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");

  const userMsgs = items.filter((i) => !i.system);
  const uniqueSenders = new Set(userMsgs.map((x) => x.sender).filter(Boolean)).size;
  const attachCount = userMsgs.filter((x) => Boolean(x.attachmentName)).length;
  const starredCount = userMsgs.filter((x) => Boolean(x.starred)).length;
  const dates = items.map((i) => i.date).filter(Boolean);
  const spanLabel = dates.length > 1 && dates[0] !== dates[dates.length - 1]
    ? `${dates[0]} to ${dates[dates.length - 1]}`
    : (dates[0] || "All dates");
  const exportedAt = new Date().toLocaleString();

  const mediaFiles = [];
  const mediaRels = [];
  let nextImgId = 1;

  const bodyChunks = [];
  const totalW = 9600;
  const noBorders = `<w:tblBorders>
    <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
  </w:tblBorders>`;

  // WhatsApp Emerald Header Card
  bodyChunks.push(`<w:tbl><w:tblPr><w:tblW w:w="${totalW}" w:type="dxa"/>${noBorders}</w:tblPr><w:tr><w:tc><w:tcPr><w:tcW w:w="${totalW}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="008069"/><w:tcMar><w:top w:w="160" w:type="dxa"/><w:left w:w="200" w:type="dxa"/><w:bottom w:w="160" w:type="dxa"/><w:right w:w="200" w:type="dxa"/></w:tcMar></w:tcPr>${buildDocxParagraphXml(buildDocxRunXml(chatName, { bold: true, sizeHalfPt: 34, color: "FFFFFF" }), { before: 0, after: 40 })}${buildDocxParagraphXml(buildDocxRunXml(`${scopeLabel}  •  ${spanLabel}  •  Exported ${exportedAt}`, { sizeHalfPt: 18, color: "D9FDD3" }), { before: 0, after: 0 })}</w:tc></w:tr></w:tbl>`);
  bodyChunks.push(buildDocxParagraphXml("", { before: 0, after: 80, line: 120 }));

  // Executive KPI Strip
  const kpiCells = [
    { label: isStarredMode ? "STARRED MESSAGES" : "MESSAGES", value: Number(userMsgs.length).toLocaleString() },
    { label: "PARTICIPANTS", value: Number(uniqueSenders).toLocaleString() },
    { label: "MEDIA & FILES", value: Number(attachCount).toLocaleString() },
    { label: isStarredMode ? "DATE SPAN" : "STARRED", value: isStarredMode ? spanLabel : Number(starredCount).toLocaleString() }
  ];
  const cellW = 2400;
  const kpiBorders = `<w:tblBorders>
    <w:top w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/>
    <w:left w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/>
    <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/>
    <w:right w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/>
    <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
    <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
  </w:tblBorders>`;
  const kpiCellsXml = kpiCells.map((c) => `
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="${cellW}" w:type="dxa"/>
        <w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/>
        <w:tcMar><w:top w:w="90" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar>
      </w:tcPr>
      ${buildDocxParagraphXml(buildDocxRunXml(c.value, { bold: true, sizeHalfPt: 24, color: "008069" }), { before: 0, after: 20 })}
      ${buildDocxParagraphXml(buildDocxRunXml(c.label, { bold: true, sizeHalfPt: 15, color: "54656F" }), { before: 0, after: 0 })}
    </w:tc>
  `).join("");
  bodyChunks.push(`<w:tbl><w:tblPr><w:tblW w:w="${cellW * 4}" w:type="dxa"/>${kpiBorders}</w:tblPr><w:tr>${kpiCellsXml}</w:tr></w:tbl>`);
  bodyChunks.push(buildDocxParagraphXml("", { before: 0, after: 100, line: 120 }));

  const emptyBorderXml = `<w:tcBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/></w:tcBorders>`;
  const bubbleW = 6850;
  const spacerW = totalW - bubbleW;

  // Chronological WhatsApp Bubbles grouped by centered date pills
  let lastDate = "";
  let lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    const dateStr = (item.date || "").trim() || "Undated";
    if (dateStr !== lastDate) {
      lastDate = dateStr;
      bodyChunks.push(`<w:tbl><w:tblPr><w:jc w:val="center"/><w:tblW w:w="3400" w:type="dxa"/>${noBorders}</w:tblPr><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="3400" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/><w:tcBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/><w:left w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/><w:right w:val="single" w:sz="4" w:space="0" w:color="D9DEE2"/></w:tcBorders><w:tcMar><w:top w:w="55" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="55" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>${buildDocxParagraphXml(buildDocxRunXml(dateStr, { bold: true, sizeHalfPt: 18, color: "54656F" }), { before: 0, after: 0, align: "center" })}</w:tc></w:tr></w:tbl>`);
      bodyChunks.push(buildDocxParagraphXml("", { before: 0, after: 60, line: 90 }));
    }

    if (item.system) {
      const sysText = `${item.time ? `${item.time} - ` : ""}${String(item.text || "").trim() || "System notice"}`;
      bodyChunks.push(`<w:tbl><w:tblPr><w:jc w:val="center"/><w:tblW w:w="6800" w:type="dxa"/>${noBorders}</w:tblPr><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="6800" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="FFF5C4"/><w:tcBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="E8D998"/><w:left w:val="single" w:sz="4" w:space="0" w:color="E8D998"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="E8D998"/><w:right w:val="single" w:sz="4" w:space="0" w:color="E8D998"/></w:tcBorders><w:tcMar><w:top w:w="60" w:type="dxa"/><w:left w:w="150" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="150" w:type="dxa"/></w:tcMar></w:tcPr>${buildDocxParagraphXml(buildDocxRunXml(sysText, { italic: true, sizeHalfPt: 18, color: "54656F" }), { before: 0, after: 0, align: "center" })}</w:tc></w:tr></w:tbl>`);
      bodyChunks.push(buildDocxParagraphXml("", { before: 0, after: 60, line: 90 }));
    } else {

    const isOut = Boolean(item.isOut);
    const senderStr = String(item.sender || "Unknown");
    const timeStr = String(item.time || "");
    const starMark = includeMeta && item.starred ? "★ " : "";
    const senderHex = rgbToHex(getParticipantRgb(senderStr, isOut));
    const fillHex = isOut ? "D9FDD3" : "FFFFFF";
    const borderHex = isOut ? "BBE8B4" : "D1D7DB";

    const cellParas = [];
    if (!isOut) {
      cellParas.push(buildDocxParagraphXml(
        buildDocxRunXml(senderStr, { bold: true, sizeHalfPt: 19, color: senderHex }),
        { before: 0, after: 40 }
      ));
    }

    const decodedImg = item.imageDataUrl && String(item.imageDataUrl).startsWith("data:image/")
      ? decodeDataUrlBytes(item.imageDataUrl)
      : null;
    if (decodedImg) {
      const imgNum = nextImgId++;
      const rId = `rIdImg${imgNum}`;
      const mediaFileName = `img_${imgNum}.${decodedImg.ext}`;
      mediaFiles.push({ path: `word/media/${mediaFileName}`, bytes: decodedImg.bytes });
      mediaRels.push(`<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${mediaFileName}"/>`);

      const srcW = Number(item.imageWidth) || 600;
      const srcH = Number(item.imageHeight) || 450;
      const maxInW = 3.6;
      const maxInH = 2.9;
      const ratio = srcW / Math.max(1, srcH);
      let inW = maxInW;
      let inH = inW / ratio;
      if (inH > maxInH) {
        inH = maxInH;
        inW = inH * ratio;
      }
      const cxEmu = Math.max(457200, Math.round(inW * 914400));
      const cyEmu = Math.max(342900, Math.round(inH * 914400));
      cellParas.push(buildDocxInlineImageParagraph(rId, imgNum, item.attachmentName || mediaFileName, cxEmu, cyEmu));
    }

    if (item.attachmentName) {
      const kindLabel = item.attachmentKind || "Attachment";
      const iconChar = kindLabel === "Photo" ? "📷" : kindLabel === "Video" ? "🎬" : kindLabel === "Voice Note" ? "🎤" : "📎";
      const attText = `${iconChar} [${kindLabel}] ${item.attachmentName}${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`;
      cellParas.push(buildDocxParagraphXml(
        buildDocxRunXml(attText, { bold: !decodedImg, sizeHalfPt: decodedImg ? 17 : 18, color: decodedImg ? "54656F" : "008069" }),
        { before: 0, after: 40, shading: decodedImg ? undefined : (isOut ? "C7F2C0" : "F0F2F5") }
      ));
    }

    const bodyText = String(item.text || "").trim();
    if (bodyText) {
      cellParas.push(buildDocxParagraphXml(
        buildDocxRunXml(bodyText, { sizeHalfPt: 21, color: "111B21" }),
        { before: 0, after: 35 }
      ));
    }

    const reactSummary = includeMeta && Array.isArray(item.reactions) && item.reactions.length
      ? item.reactions.map((r) => `${r.emoji}${r.sender ? ` (${r.sender})` : ""}`).join(" · ")
      : "";
    if (reactSummary) {
      cellParas.push(buildDocxParagraphXml(
        buildDocxRunXml(`Reactions: ${reactSummary}`, { italic: true, sizeHalfPt: 17, color: "54656F" }),
        { before: 0, after: 30 }
      ));
    }

    // Bottom-right time + edited + star + WhatsApp double ticks inside bubble
    const editedRun = includeMeta && item.edited
      ? buildDocxRunXml("Edited  ", { italic: true, sizeHalfPt: 15, color: "667781" })
      : "";
    const footerRuns = [
      starMark ? buildDocxRunXml(starMark, { bold: true, sizeHalfPt: 16, color: "D97706" }) : "",
      editedRun,
      buildDocxRunXml(timeStr || "", { sizeHalfPt: 16, color: "667781" }),
      isOut ? buildDocxRunXml("  ✓✓", { bold: true, sizeHalfPt: 16, color: "009688" }) : ""
    ].join("");
    cellParas.push(buildDocxParagraphXml(footerRuns, { before: 10, after: 0, align: "right" }));

    const bubbleCellXml = `<w:tc><w:tcPr><w:tcW w:w="${bubbleW}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${fillHex}"/><w:tcBorders><w:top w:val="single" w:sz="6" w:space="0" w:color="${borderHex}"/><w:left w:val="single" w:sz="6" w:space="0" w:color="${borderHex}"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="${borderHex}"/><w:right w:val="single" w:sz="6" w:space="0" w:color="${borderHex}"/></w:tcBorders><w:tcMar><w:top w:w="95" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>${cellParas.join("")}</w:tc>`;
    const spacerCellXml = `<w:tc><w:tcPr><w:tcW w:w="${spacerW}" w:type="dxa"/>${emptyBorderXml}</w:tcPr><w:p/></w:tc>`;

    const rowCellsXml = isOut ? `${spacerCellXml}${bubbleCellXml}` : `${bubbleCellXml}${spacerCellXml}`;
    const keepTogether = bodyText.length < 1800 ? "<w:cantSplit/>" : "";
    bodyChunks.push(`<w:tbl><w:tblPr><w:tblW w:w="${totalW}" w:type="dxa"/>${noBorders}</w:tblPr><w:tr><w:trPr>${keepTogether}</w:trPr>${rowCellsXml}</w:tr></w:tbl>`);
    bodyChunks.push(buildDocxParagraphXml("", { before: 0, after: 55, line: 80 }));
    }

    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (idx > 0 && (idx % 120 === 0 || nowMs - lastYieldAt >= 28)) {
      throwIfAborted(signal, "Word document export cancelled.");
      if (onProgress) {
        onProgress({ processed: idx, total: items.length, percent: Math.round((idx / items.length) * 65) });
      }
      await yieldFrame();
      throwIfAborted(signal, "Word document export cancelled.");
      lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
    }
  }
  throwIfAborted(signal, "Word document export cancelled.");

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="jpg" ContentType="image/jpeg"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
  ${mediaRels.join("\n  ")}
</Relationships>`;

  const settingsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:displayBackgroundShape/>
  <w:zoom w:percent="100"/>
</w:settings>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>
        <w:sz w:val="21"/>
        <w:szCs w:val="21"/>
        <w:color w:val="111B21"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
  </w:style>
</w:styles>`;

  const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr>
      <w:pBdr><w:top w:val="single" w:sz="4" w:space="4" w:color="D1D7DB"/></w:pBdr>
      <w:jc w:val="right"/>
    </w:pPr>
    <w:r><w:rPr><w:sz w:val="16"/><w:color w:val="54656F"/></w:rPr><w:t xml:space="preserve">WhatsApp Chat Viewer  |  ${escapeXml(scopeLabel)}  |  Page </w:t></w:r>
    <w:r><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>
    <w:r><w:fldChar w:fldCharType="separate"/></w:r>
    <w:r><w:rPr><w:sz w:val="16"/><w:color w:val="54656F"/></w:rPr><w:t>1</w:t></w:r>
    <w:r><w:fldChar w:fldCharType="end"/></w:r>
    <w:r><w:rPr><w:sz w:val="16"/><w:color w:val="54656F"/></w:rPr><w:t xml:space="preserve"> of </w:t></w:r>
    <w:r><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:instrText xml:space="preserve"> NUMPAGES </w:instrText></w:r>
    <w:r><w:fldChar w:fldCharType="separate"/></w:r>
    <w:r><w:rPr><w:sz w:val="16"/><w:color w:val="54656F"/></w:rPr><w:t>1</w:t></w:r>
    <w:r><w:fldChar w:fldCharType="end"/></w:r>
  </w:p>
</w:ftr>`;

  const docHeaderXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:background w:color="EFEAE2"/>
  <w:body>
`;
  const docFooterXml = `
    <w:sectPr>
      <w:footerReference w:type="default" r:id="rId2"/>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="900" w:right="960" w:bottom="900" w:left="960" w:header="600" w:footer="600" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const docXmlParts = [docHeaderXml];
  for (let c = 0; c < bodyChunks.length; c += 200) {
    docXmlParts.push(bodyChunks.slice(c, c + 200).join("\n"));
    if (c + 200 < bodyChunks.length) docXmlParts.push("\n");
  }
  docXmlParts.push(docFooterXml);
  const documentXmlBlob = new Blob(docXmlParts, { type: "application/xml;charset=utf-8" });

  return {
    "[Content_Types].xml": contentTypesXml,
    "_rels/.rels": rootRelsXml,
    "word/_rels/document.xml.rels": docRelsXml,
    "word/styles.xml": stylesXml,
    "word/settings.xml": settingsXml,
    "word/footer1.xml": footerXml,
    "word/document.xml": documentXmlBlob,
    mediaFiles,
    itemCount: userMsgs.length
  };
}

/**
 * Packages the complete chat (or starred/filtered scope) into a native Microsoft Word (.docx) file
 * via JSZip with WhatsApp speech bubbles, full UTF-8 Unicode support, and embedded photos.
 */
export async function exportChatDocx(chatMeta, transcriptItems, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "Word document export cancelled.");
  const items = Array.isArray(transcriptItems) ? transcriptItems : [];
  if (items.length === 0) {
    throw new Error("No messages available to export as Word document.");
  }

  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");
  const isStarredMode = options.mode === "starred";
  const scopeSuffix = options.scopeSuffix ? `-${sanitizeFileSlug(options.scopeSuffix)}` : "";

  const parts = await buildChatDocxParts(chatMeta, items, options);
  throwIfAborted(signal, "Word document export cancelled.");
  const zip = new JSZip();
  zip.file("[Content_Types].xml", parts["[Content_Types].xml"]);
  zip.file("_rels/.rels", parts["_rels/.rels"]);
  zip.file("word/_rels/document.xml.rels", parts["word/_rels/document.xml.rels"]);
  zip.file("word/styles.xml", parts["word/styles.xml"]);
  zip.file("word/settings.xml", parts["word/settings.xml"]);
  zip.file("word/footer1.xml", parts["word/footer1.xml"]);
  zip.file("word/document.xml", parts["word/document.xml"], {
    compression: "DEFLATE",
    compressionOptions: { level: 6 }
  });

  if (Array.isArray(parts.mediaFiles)) {
    for (const mf of parts.mediaFiles) {
      zip.file(mf.path, mf.bytes, { compression: "STORE" });
    }
  }

  const blob = await zip.generateAsync(
    {
      type: "blob",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    },
    (meta) => {
      throwIfAborted(signal, "Word document export cancelled.");
      if (onProgress) {
        onProgress({ processed: items.length, total: items.length, percent: 65 + Math.round((meta.percent || 0) * 0.35) });
      }
    }
  );

  throwIfAborted(signal, "Word document export cancelled.");
  const fileName = isStarredMode
    ? `${sanitizeFileSlug(chatName)}-starred-messages.docx`
    : `${sanitizeFileSlug(chatName)}${scopeSuffix}-full-chat.docx`;

  if (options.download !== false && typeof document !== "undefined") {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
  }

  if (onProgress) {
    onProgress({ processed: items.length, total: items.length, percent: 100 });
  }

  return {
    fileName,
    sizeBytes: blob.size,
    itemCount: parts.itemCount,
    embeddedImages: Array.isArray(parts.mediaFiles) ? parts.mediaFiles.length : 0,
    blob
  };
}

function escapeHtmlText(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatWhatsAppInlineText(escapedSegment) {
  // Format WhatsApp monospace, bold, italic, and strikethrough only on plain text (never inside URLs/tags)
  const codeTokens = [];
  let s = escapedSegment.replace(/`([^`\n]+)`/g, (_, inner) => {
    const token = `\u0000CODE${codeTokens.length}\u0000`;
    codeTokens.push(`<code>${inner}</code>`);
    return token;
  });
  s = s
    .replace(/(^|[\s(>])\*([^\s*][^*]*?[^\s*]|[^\s*])\*(?=$|[\s).,!?:;<])/g, "$1<strong>$2</strong>")
    .replace(/(^|[\s(>])_([^\s_][^_]*?[^\s_]|[^\s_])_(?=$|[\s).,!?:;<])/g, "$1<em>$2</em>")
    .replace(/(^|[\s(>])~([^\s~][^~]*?[^\s~]|[^\s~])~(?=$|[\s).,!?:;<])/g, "$1<s>$2</s>");
  return s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || "");
}

export function formatHtmlRichBody(str) {
  const escaped = escapeHtmlText(String(str || "").trim());
  const urlRe = /(https?:\/\/[^\s<>"']+)/gi;
  let out = "";
  let lastIndex = 0;
  let m;
  while ((m = urlRe.exec(escaped)) !== null) {
    if (m.index > lastIndex) {
      out += formatWhatsAppInlineText(escaped.slice(lastIndex, m.index));
    }
    const url = m[1];
    out += `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
    lastIndex = m.index + m[0].length;
  }
  if (lastIndex < escaped.length) {
    out += formatWhatsAppInlineText(escaped.slice(lastIndex));
  }
  return out.replace(/\r?\n/g, "<br>");
}

/**
 * Generates chunked HTML parts for a self-contained WhatsApp-style interactive HTML archive
 * so huge histories never trigger V8 RangeError: Invalid string length.
 */
export function buildChatHtmlBlobParts(chatMeta, transcriptItems, options = {}) {
  const items = Array.isArray(transcriptItems) ? transcriptItems : [];
  const includeMeta = options.includeMeta !== false;
  const startLight = options.isDark === false;
  const scopeLabel = options.scopeLabel || "Standalone Interactive Archive";
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");

  const userMsgs = items.filter((i) => !i.system);
  const sendersList = [...new Set(userMsgs.map((x) => x.sender).filter(Boolean))];
  const attachCount = userMsgs.filter((x) => Boolean(x.attachmentName)).length;
  const starredCount = userMsgs.filter((x) => Boolean(x.starred)).length;
  const dates = items.map((i) => i.date).filter(Boolean);
  const spanLabel = dates.length > 1 && dates[0] !== dates[dates.length - 1]
    ? `${dates[0]} to ${dates[dates.length - 1]}`
    : (dates[0] || "All dates");
  const exportedAt = new Date().toLocaleString();

  const messageBlocks = [];
  let lastDate = "";
  let msgSeq = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const dateStr = (item.date || "").trim() || "Undated";
    if (dateStr !== lastDate) {
      lastDate = dateStr;
      messageBlocks.push(`<div class="wa-date-divider" data-date="${escapeHtmlText(dateStr)}"><span>${escapeHtmlText(dateStr)}</span></div>`);
    }
    if (item.system) {
      messageBlocks.push(`<div class="wa-sys-msg">${escapeHtmlText(item.text || "System notice")}</div>`);
      continue;
    }

    msgSeq++;
    const sender = String(item.sender || "Unknown");
    const isOut = Boolean(item.isOut);
    const hexColor = "#" + rgbToHex(getParticipantRgb(sender, isOut));
    const starBadge = includeMeta && item.starred ? `<span class="wa-star" title="Starred">★</span>` : "";
    const editedBadge = includeMeta && item.edited ? `<span class="wa-edited">Edited</span>` : "";

    let attHtml = "";
    if (item.attachmentName) {
      const attNameEsc = escapeHtmlText(item.attachmentName);
      const kindEsc = escapeHtmlText(item.attachmentKind || "Attachment");
      const sizeHtml = item.attachmentSize ? ` <em>(${escapeHtmlText(item.attachmentSize)})</em>` : "";
      const relUrl = item.relativeMediaUrl ? escapeHtmlText(item.relativeMediaUrl) : "";
      const imgSrc = item.imageDataUrl || (item.attachmentKind === "Photo" ? item.relativeMediaUrl : "");
      const audioSrc = item.audioDataUrl || (item.attachmentKind === "Voice Note" ? item.relativeMediaUrl : "");
      const videoSrc = item.videoDataUrl || (item.attachmentKind === "Video" ? item.relativeMediaUrl : "");

      let mediaPreviewHtml = "";
      if (imgSrc) {
        mediaPreviewHtml = `<a class="wa-img-link" href="${escapeHtmlText(imgSrc)}" data-zoom="1" title="Click to enlarge"><img class="wa-img" src="${escapeHtmlText(imgSrc)}" alt="${attNameEsc}" loading="lazy" /></a>`;
      } else if (videoSrc) {
        mediaPreviewHtml = `<video class="wa-video" controls preload="metadata" src="${escapeHtmlText(videoSrc)}"></video>`;
      } else if (audioSrc) {
        mediaPreviewHtml = `<audio class="wa-audio" controls preload="metadata" src="${escapeHtmlText(audioSrc)}"></audio>`;
      }

      const chipInner = relUrl
        ? `<a class="wa-att-link" href="${relUrl}" download="${attNameEsc}"><span>${kindEsc}:</span> <strong>${attNameEsc}</strong>${sizeHtml} <u>Download</u></a>`
        : `<span>${kindEsc}:</span> <strong>${attNameEsc}</strong>${sizeHtml}`;

      attHtml = `<div class="wa-att">${mediaPreviewHtml}<div class="wa-att-chip">${chipInner}</div></div>`;
    }

    const bodyHtml = item.text && String(item.text).trim()
      ? `<div class="wa-body">${formatHtmlRichBody(item.text)}</div>`
      : "";
    const reactHtml = includeMeta && Array.isArray(item.reactions) && item.reactions.length
      ? `<div class="wa-reacts">${item.reactions.map((r) => `<span>${escapeHtmlText(r.emoji)}</span>`).join("")}</div>`
      : "";

    const searchBlob = escapeHtmlText(`${sender} ${item.text || ""} ${item.attachmentName || ""}`.toLowerCase());
    messageBlocks.push(`
      <article class="wa-row ${isOut ? "out" : "in"}" data-seq="${msgSeq}" data-sender="${escapeHtmlText(sender)}" data-starred="${item.starred ? "1" : "0"}" data-search="${searchBlob}">
        <div class="wa-bubble">
          ${!isOut ? `<div class="wa-sender" style="color:${hexColor}">${escapeHtmlText(sender)}</div>` : ""}
          ${attHtml}
          ${bodyHtml}
          <div class="wa-meta">
            ${starBadge}
            ${editedBadge}
            <span class="wa-time">${escapeHtmlText(item.time || "")}</span>
            ${isOut ? `<span class="wa-ticks" aria-label="Read">✓✓</span>` : ""}
          </div>
          ${reactHtml}
        </div>
      </article>
    `);
  }

  const senderOptionsHtml = sendersList
    .map((s) => `<option value="${escapeHtmlText(s)}">${escapeHtmlText(s)}</option>`)
    .join("");

  const headHtml = `<!doctype html>
<html lang="en"${startLight ? ' data-theme="light"' : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtmlText(chatName)} — WhatsApp Chat Export</title>
<style>
  :root {
    --bg: #0b141a;
    --panel: #111b21;
    --panel-2: #202c33;
    --border: #2a3942;
    --text: #e9edef;
    --muted: #8696a0;
    --accent: #00a884;
    --in: #202c33;
    --out: #005c4b;
    --pill: #182229;
    --pattern: rgba(255, 255, 255, 0.04);
    --wa-doodle-pattern: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cg fill='none' stroke='%23e9edef' stroke-opacity='0.055' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 18h20a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H26l-7 6v-6h-1a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4z'/%3E%3Ccircle cx='86' cy='26' r='10'/%3E%3Ccircle cx='82.5' cy='24' r='1' fill='%23e9edef' fill-opacity='0.055'/%3E%3Ccircle cx='89.5' cy='24' r='1' fill='%23e9edef' fill-opacity='0.055'/%3E%3Cpath d='M82 29c1.5 2 6.5 2 8 0'/%3E%3Cpath d='M145 20l4 8 8 1-6 6 1.5 8-7.5-4-7.5 4 1.5-8-6-6 8-1z'/%3E%3Cpath d='M30 82c-4-5-11-2.5-11 3.5 0 5.5 11 11.5 11 11.5s11-6 11-11.5c0-6-7-8.5-11-3.5z'/%3E%3Crect x='76' y='74' width='22' height='16' rx='3'/%3E%3Ccircle cx='87' cy='82' r='4'/%3E%3Cpath d='M82 74l2-3h6l2 3'/%3E%3Cpath d='M146 72a4 4 0 0 0-4 4v8a4 4 0 0 0 8 0v-8a4 4 0 0 0-4-4z'/%3E%3Cpath d='M138 82a8 8 0 0 0 16 0M146 90v5M141 95h10'/%3E%3Cpath d='M20 144l18-10-6 18-4-6z'/%3E%3Cpath d='M78 134h16v11a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-11zM94 137h3a2.5 2.5 0 0 1 0 5h-3'/%3E%3Cpath d='M138 150v-14l14-3v14'/%3E%3Ccircle cx='135' cy='150' r='3'/%3E%3Ccircle cx='149' cy='147' r='3'/%3E%3C/g%3E%3C/svg%3E");
  }
  [data-theme="light"] {
    --bg: #efeae2;
    --panel: #ffffff;
    --panel-2: #f0f2f5;
    --border: #d9dee2;
    --text: #111b21;
    --muted: #54656f;
    --accent: #008069;
    --in: #ffffff;
    --out: #d9fdd3;
    --pill: #ffffff;
    --pattern: rgba(17, 27, 33, 0.055);
    --wa-doodle-pattern: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cg fill='none' stroke='%23111b21' stroke-opacity='0.075' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 18h20a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H26l-7 6v-6h-1a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4z'/%3E%3Ccircle cx='86' cy='26' r='10'/%3E%3Ccircle cx='82.5' cy='24' r='1' fill='%23111b21' fill-opacity='0.075'/%3E%3Ccircle cx='89.5' cy='24' r='1' fill='%23111b21' fill-opacity='0.075'/%3E%3Cpath d='M82 29c1.5 2 6.5 2 8 0'/%3E%3Cpath d='M145 20l4 8 8 1-6 6 1.5 8-7.5-4-7.5 4 1.5-8-6-6 8-1z'/%3E%3Cpath d='M30 82c-4-5-11-2.5-11 3.5 0 5.5 11 11.5 11 11.5s11-6 11-11.5c0-6-7-8.5-11-3.5z'/%3E%3Crect x='76' y='74' width='22' height='16' rx='3'/%3E%3Ccircle cx='87' cy='82' r='4'/%3E%3Cpath d='M82 74l2-3h6l2 3'/%3E%3Cpath d='M146 72a4 4 0 0 0-4 4v8a4 4 0 0 0 8 0v-8a4 4 0 0 0-4-4z'/%3E%3Cpath d='M138 82a8 8 0 0 0 16 0M146 90v5M141 95h10'/%3E%3Cpath d='M20 144l18-10-6 18-4-6z'/%3E%3Cpath d='M78 134h16v11a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-11zM94 137h3a2.5 2.5 0 0 1 0 5h-3'/%3E%3Cpath d='M138 150v-14l14-3v14'/%3E%3Ccircle cx='135' cy='150' r='3'/%3E%3Ccircle cx='149' cy='147' r='3'/%3E%3C/g%3E%3C/svg%3E");
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.45;
  }
  .wa-shell { max-width: 920px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; border-inline: 1px solid var(--border); background: var(--bg); }
  .wa-top {
    position: sticky; top: 0; z-index: 20;
    background: var(--panel); border-bottom: 1px solid var(--border);
    padding: 14px 18px 12px;
  }
  .wa-top-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .wa-title { margin: 0; font-size: 18px; font-weight: 700; }
  .wa-sub { margin: 3px 0 0; font-size: 12.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .wa-controls { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; align-items: center; }
  .wa-controls input, .wa-controls select, .wa-btn {
    background: var(--panel-2); color: var(--text); border: 1px solid var(--border);
    border-radius: 8px; padding: 7px 10px; font-size: 13px; outline: none;
  }
  .wa-controls input { flex: 1 1 200px; min-width: 150px; }
  .wa-controls input:focus, .wa-controls select:focus { border-color: var(--accent); }
  .wa-btn { cursor: pointer; font-weight: 600; white-space: nowrap; }
  .wa-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
  .wa-count { font-size: 12px; color: var(--muted); margin-left: auto; font-variant-numeric: tabular-nums; }
  .wa-stream {
    padding: 18px 22px 36px; display: flex; flex-direction: column; gap: 6px;
    background-image: var(--wa-doodle-pattern);
    background-size: 180px 180px;
    background-repeat: repeat;
  }
  .wa-stream[data-bg-pattern="transparent"] {
    background-image: none;
    background-color: transparent;
  }
  .wa-date-divider { text-align: center; margin: 10px 0 6px; }
  .wa-date-divider span {
    display: inline-block; background: var(--pill); color: var(--muted); border: 1px solid var(--border);
    border-radius: 8px; padding: 4px 11px; font-size: 11.5px; font-weight: 600;
  }
  .wa-sys-msg {
    align-self: center; background: var(--pill); color: var(--muted); border: 1px solid var(--border);
    border-radius: 8px; padding: 5px 12px; font-size: 12px; text-align: center; max-width: 85%; margin: 4px 0;
  }
  .wa-row { display: flex; }
  .wa-row.in { justify-content: flex-start; }
  .wa-row.out { justify-content: flex-end; }
  .wa-row[hidden] { display: none; }
  .wa-bubble {
    max-width: min(76%, 560px); padding: 8px 11px 6px; border-radius: 10px;
    background: var(--in); border: 1px solid var(--border); word-break: break-word; position: relative;
    box-shadow: 0 1px 1.5px rgba(0, 0, 0, 0.12);
  }
  .wa-row.in .wa-bubble::before {
    content: ""; position: absolute; top: 0; left: -7px; width: 0; height: 0;
    border-top: 9px solid var(--in); border-left: 8px solid transparent;
  }
  .wa-row.out .wa-bubble { background: var(--out); border-color: transparent; }
  .wa-row.out .wa-bubble::before {
    content: ""; position: absolute; top: 0; right: -7px; width: 0; height: 0;
    border-top: 9px solid var(--out); border-right: 8px solid transparent;
  }
  .wa-sender { font-size: 12.5px; font-weight: 700; margin-bottom: 3px; }
  .wa-body { font-size: 14px; }
  .wa-body code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; background: rgba(0,0,0,0.16); padding: 1px 5px; border-radius: 4px; }
  [data-theme="light"] .wa-body code { background: rgba(0,0,0,0.07); }
  .wa-body a { color: #53bdeb; word-break: break-all; }
  [data-theme="light"] .wa-body a { color: #027eb5; }
  .wa-att { margin-bottom: 5px; }
  .wa-img-link { display: block; text-decoration: none; }
  .wa-img { display: block; max-width: 100%; max-height: 320px; border-radius: 7px; margin-bottom: 4px; object-fit: cover; cursor: zoom-in; }
  .wa-video { display: block; width: 100%; max-height: 300px; border-radius: 7px; margin-bottom: 4px; background: #000; }
  .wa-audio { display: block; width: min(290px, 100%); height: 36px; margin-bottom: 4px; }
  .wa-att-chip { font-size: 12px; color: var(--muted); background: rgba(0,0,0,0.14); padding: 5px 8px; border-radius: 6px; }
  [data-theme="light"] .wa-att-chip { background: rgba(0,0,0,0.05); }
  .wa-att-link { color: inherit; text-decoration: none; display: inline-flex; flex-wrap: wrap; gap: 4px; align-items: center; }
  .wa-att-link u { color: var(--accent); font-weight: 600; }
  .wa-meta { display: flex; justify-content: flex-end; align-items: center; gap: 4px; margin-top: 3px; font-size: 11px; color: var(--muted); }
  .wa-star { color: #f59e0b; font-size: 11.5px; }
  .wa-edited { font-style: italic; opacity: 0.85; }
  .wa-ticks { color: #53bdeb; font-weight: 700; font-size: 11px; letter-spacing: -1px; }
  [data-theme="light"] .wa-ticks { color: #009688; }
  .wa-reacts { display: inline-flex; gap: 3px; margin-top: 4px; font-size: 12px; background: var(--panel); border: 1px solid var(--border); border-radius: 999px; padding: 1px 7px; }
  .wa-foot { margin-top: auto; padding: 14px 18px; border-top: 1px solid var(--border); font-size: 12px; color: var(--muted); text-align: center; }
  .wa-lightbox {
    position: fixed; inset: 0; z-index: 90; background: rgba(0,0,0,0.88);
    display: flex; align-items: center; justify-content: center; padding: 20px;
  }
  .wa-lightbox[hidden] { display: none; }
  .wa-lightbox img { max-width: 94vw; max-height: 90vh; border-radius: 8px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
  .wa-lightbox-close {
    position: fixed; top: 16px; right: 18px; background: #111b21; color: #fff;
    border: 1px solid #2a3942; border-radius: 8px; padding: 8px 14px; font-weight: 600; cursor: pointer;
  }
  @media (max-width: 640px) {
    .wa-bubble { max-width: 88%; }
    .wa-stream { padding: 12px 12px 28px; }
  }
  @media print { .wa-controls, .wa-lightbox { display: none !important; } .wa-shell { border: 0; } }
</style>
</head>
<body>
<div class="wa-shell">
  <header class="wa-top">
    <div class="wa-top-row">
      <div>
        <h1 class="wa-title">${escapeHtmlText(chatName)}</h1>
        <p class="wa-sub">${escapeHtmlText(scopeLabel)} · ${escapeHtmlText(spanLabel)} · ${Number(userMsgs.length).toLocaleString()} messages · ${sendersList.length} participants · ${attachCount} media/docs · ${starredCount} starred · Generated ${escapeHtmlText(exportedAt)}</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button type="button" class="wa-btn${options.showBgPattern !== false ? " active" : ""}" id="waPatternBtn">${options.showBgPattern !== false ? "Doodle BG: On" : "Doodle BG: Transparent"}</button>
        <button type="button" class="wa-btn" id="waThemeBtn">${startLight ? "Dark Mode" : "Light Mode"}</button>
      </div>
    </div>
    <div class="wa-controls">
      <input type="search" id="waSearch" placeholder="Search exported messages…" aria-label="Search exported messages">
      <select id="waSender" aria-label="Filter by sender">
        <option value="">All Senders</option>
        ${senderOptionsHtml}
      </select>
      <button type="button" class="wa-btn" id="waStarFilter" aria-pressed="false">Starred Only</button>
      <span class="wa-count" id="waCount">${Number(userMsgs.length).toLocaleString()} messages</span>
    </div>
  </header>
  <main class="wa-stream" id="waStream" data-bg-pattern="${options.showBgPattern !== false ? "enabled" : "transparent"}">
`;

  const footHtml = `
  </main>
  <footer class="wa-foot">Exported locally by WhatsApp Chat Viewer — offline WhatsApp-styled archive (zero server uploads)</footer>
</div>
<div class="wa-lightbox" id="waLightbox" hidden>
  <button type="button" class="wa-lightbox-close" id="waLightboxClose">Close (Esc)</button>
  <img id="waLightboxImg" src="" alt="Preview" />
</div>
<script>
(function(){
  var qEl = document.getElementById("waSearch");
  var sEl = document.getElementById("waSender");
  var stBtn = document.getElementById("waStarFilter");
  var cntEl = document.getElementById("waCount");
  var thBtn = document.getElementById("waThemeBtn");
  var patBtn = document.getElementById("waPatternBtn");
  var streamEl = document.getElementById("waStream");
  var lb = document.getElementById("waLightbox");
  var lbImg = document.getElementById("waLightboxImg");
  var lbClose = document.getElementById("waLightboxClose");
  var rows = Array.prototype.slice.call(document.querySelectorAll(".wa-row"));
  var dates = Array.prototype.slice.call(document.querySelectorAll(".wa-date-divider"));
  var onlyStarred = false;
  function apply(){
    var q = (qEl.value || "").trim().toLowerCase();
    var sender = sEl.value || "";
    var visible = 0;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var ok = (!q || (r.getAttribute("data-search") || "").indexOf(q) !== -1)
        && (!sender || r.getAttribute("data-sender") === sender)
        && (!onlyStarred || r.getAttribute("data-starred") === "1");
      r.hidden = !ok;
      if (ok) visible++;
    }
    for (var d = 0; d < dates.length; d++) {
      var cur = dates[d].nextElementSibling;
      var any = false;
      while (cur && !cur.classList.contains("wa-date-divider")) {
        if (cur.classList.contains("wa-row") && !cur.hidden) { any = true; break; }
        cur = cur.nextElementSibling;
      }
      dates[d].style.display = any ? "" : "none";
    }
    cntEl.textContent = visible.toLocaleString() + " / " + rows.length.toLocaleString() + " messages";
  }
  qEl.addEventListener("input", apply);
  sEl.addEventListener("change", apply);
  stBtn.addEventListener("click", function(){
    onlyStarred = !onlyStarred;
    stBtn.classList.toggle("active", onlyStarred);
    stBtn.setAttribute("aria-pressed", String(onlyStarred));
    apply();
  });
  if (patBtn && streamEl) {
    patBtn.addEventListener("click", function(){
      var cur = streamEl.getAttribute("data-bg-pattern") !== "transparent";
      var next = !cur;
      streamEl.setAttribute("data-bg-pattern", next ? "enabled" : "transparent");
      patBtn.classList.toggle("active", next);
      patBtn.textContent = next ? "Doodle BG: On" : "Doodle BG: Transparent";
    });
  }
  thBtn.addEventListener("click", function(){
    var isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      document.documentElement.removeAttribute("data-theme");
      thBtn.textContent = "Light Mode";
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      thBtn.textContent = "Dark Mode";
    }
  });
  document.addEventListener("click", function(e){
    var link = e.target && e.target.closest ? e.target.closest("a.wa-img-link") : null;
    if (link && lb && lbImg) {
      e.preventDefault();
      lbImg.src = link.getAttribute("href") || "";
      lb.hidden = false;
    }
  });
  if (lbClose) lbClose.addEventListener("click", function(){ lb.hidden = true; lbImg.src = ""; });
  if (lb) lb.addEventListener("click", function(e){ if (e.target === lb) { lb.hidden = true; lbImg.src = ""; } });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && lb && !lb.hidden) { lb.hidden = true; lbImg.src = ""; } });
})();
</script>
</body>
</html>`;

  const parts = [headHtml];
  for (let c = 0; c < messageBlocks.length; c += 200) {
    parts.push(messageBlocks.slice(c, c + 200).join("\n"));
    if (c + 200 < messageBlocks.length) parts.push("\n");
  }
  parts.push(footHtml);

  return {
    parts,
    itemCount: userMsgs.length
  };
}

export function buildChatHtmlString(chatMeta, transcriptItems, options = {}) {
  return buildChatHtmlBlobParts(chatMeta, transcriptItems, options).parts.join("");
}

export function exportChatHtml(chatMeta, transcriptItems, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "HTML export cancelled.");
  const items = Array.isArray(transcriptItems) ? transcriptItems : [];
  if (items.length === 0) {
    throw new Error("No messages available to export as HTML.");
  }
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");
  const isStarredMode = options.mode === "starred";
  const scopeSuffix = options.scopeSuffix ? `-${sanitizeFileSlug(options.scopeSuffix)}` : "";
  const { parts, itemCount } = buildChatHtmlBlobParts(chatMeta, items, options);
  throwIfAborted(signal, "HTML export cancelled.");
  const blob = new Blob(parts, { type: "text/html;charset=utf-8" });
  const fileName = isStarredMode
    ? `${sanitizeFileSlug(chatName)}-starred-messages.html`
    : `${sanitizeFileSlug(chatName)}${scopeSuffix}-interactive.html`;

  throwIfAborted(signal, "HTML export cancelled.");
  if (options.download !== false && typeof document !== "undefined") {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
  }

  let totalChars = 0;
  for (let i = 0; i < parts.length; i++) totalChars += parts[i].length;
  const htmlContent = totalChars <= 16_000_000 ? parts.join("") : "";

  return {
    fileName,
    sizeBytes: blob.size,
    itemCount,
    htmlContent,
    blob
  };
}

/**
 * Packages a complete WhatsApp-styled interactive HTML chat viewer + ALL original media files
 * inside a media/ subfolder into a single portable ZIP archive.
 */
export async function exportChatHtmlMediaZip(chatMeta, transcriptItems, mediaFiles = [], options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "HTML + Media ZIP export cancelled.");
  const items = Array.isArray(transcriptItems) ? transcriptItems : [];
  if (items.length === 0) {
    throw new Error("No messages available to export.");
  }
  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");
  const slug = sanitizeFileSlug(chatName);
  const scopeSuffix = options.scopeSuffix ? `-${sanitizeFileSlug(options.scopeSuffix)}` : "";

  const { parts } = buildChatHtmlBlobParts(chatMeta, items, options);
  throwIfAborted(signal, "HTML + Media ZIP export cancelled.");
  const htmlBlob = new Blob(parts, { type: "text/html;charset=utf-8" });
  const zip = new JSZip();
  zip.file(`${slug}${scopeSuffix}-whatsapp-chat.html`, htmlBlob, {
    compression: "DEFLATE",
    compressionOptions: { level: 6 }
  });

  let packedCount = 0;
  if (Array.isArray(mediaFiles) && mediaFiles.length > 0) {
    const mediaFolder = zip.folder("media");
    for (let i = 0; i < mediaFiles.length; i++) {
      throwIfAborted(signal, "HTML + Media ZIP export cancelled.");
      const mf = mediaFiles[i];
      if (!mf || !mf.archiveName) continue;
      try {
        const bytes = await readMediaBytes(mf);
        throwIfAborted(signal, "HTML + Media ZIP export cancelled.");
        if (!bytes) continue;
        const ext = (mf.archiveName.split(".").pop() || "").toLowerCase();
        const useStore = ALREADY_COMPRESSED_EXTS.has(ext);
        mediaFolder.file(
          mf.archiveName,
          bytes,
          useStore ? { compression: "STORE" } : { compression: "DEFLATE", compressionOptions: { level: 6 } }
        );
        packedCount++;
      } catch (err) {
        if (err && err.name === "AbortError") throw err;
        // Ignore unreadable single asset and continue packing archive
      }
      if (onProgress && (i % 5 === 0 || i === mediaFiles.length - 1)) {
        onProgress({ processed: i + 1, total: mediaFiles.length, percent: Math.round(((i + 1) / mediaFiles.length) * 55) });
      }
      if (i % 15 === 0) {
        await yieldFrame();
      }
    }
  }

  throwIfAborted(signal, "HTML + Media ZIP export cancelled.");
  const zipBlob = await zip.generateAsync(
    { type: "blob", compression: "STORE" },
    (meta) => {
      throwIfAborted(signal, "HTML + Media ZIP export cancelled.");
      if (onProgress) {
        onProgress({ processed: items.length, total: items.length, percent: 55 + Math.round((meta.percent || 0) * 0.45) });
      }
    }
  );
  throwIfAborted(signal, "HTML + Media ZIP export cancelled.");
  const fileName = `${slug}${scopeSuffix}-whatsapp-archive.zip`;

  if (options.download !== false && typeof document !== "undefined") {
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
  }
  if (onProgress) {
    onProgress({ processed: items.length, total: items.length, percent: 100 });
  }
  return {
    fileName,
    sizeBytes: zipBlob.size,
    itemCount: items.filter((i) => !i.system).length,
    mediaFilesCount: packedCount,
    blob: zipBlob
  };
}

const ALREADY_COMPRESSED_EXTS = new Set([
  "jpg", "jpeg", "png", "webp", "gif", "avif", "heic", "heif",
  "mp4", "m4v", "mov", "webm", "3gp", "mkv",
  "opus", "ogg", "oga", "m4a", "mp3", "aac", "amr",
  "pdf", "zip", "gz", "7z", "rar", "docx", "xlsx", "pptx"
]);

function sanitizeArchiveEntryName(name, fallback = "file") {
  const cleaned = String(name || "")
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, "_")
    .replace(/^\.+/, "")
    .trim();
  return cleaned || fallback;
}

function dedupeArchiveName(baseName, usedSet) {
  let candidate = baseName;
  let counter = 2;
  const dotIdx = baseName.lastIndexOf(".");
  const hasExt = dotIdx > 0 && dotIdx < baseName.length - 1;
  const stem = hasExt ? baseName.slice(0, dotIdx) : baseName;
  const ext = hasExt ? baseName.slice(dotIdx) : "";
  while (usedSet.has(candidate.toLowerCase())) {
    candidate = `${stem}-${counter}${ext}`;
    counter++;
  }
  usedSet.add(candidate.toLowerCase());
  return candidate;
}

async function readMediaBytes(media) {
  if (!media) return null;
  if (media.blob instanceof Blob) {
    return await media.blob.arrayBuffer();
  }
  if (media.url) {
    const res = await fetch(media.url);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  }
  return null;
}

function buildJsonBlobFromPayload(payload) {
  const safe = payload && typeof payload === "object" ? payload : {};
  const msgs = Array.isArray(safe.messages) ? safe.messages : null;
  if (!msgs || msgs.length <= 500) {
    return new Blob([JSON.stringify(safe, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
  }
  const headerObj = { ...safe, messages: [] };
  const headJson = JSON.stringify(headerObj, null, 2);
  const splitToken = '"messages": []';
  const idx = headJson.lastIndexOf(splitToken);
  if (idx === -1) {
    return new Blob([JSON.stringify(safe, null, 2) + "\n"], { type: "application/json;charset=utf-8" });
  }
  const before = headJson.slice(0, idx) + '"messages": [\n';
  const after = "\n  ]" + headJson.slice(idx + splitToken.length) + "\n";
  const parts = [before];
  for (let i = 0; i < msgs.length; i += 200) {
    const slice = msgs.slice(i, i + 200);
    const chunkText = slice
      .map((item) => {
        const ind = JSON.stringify(item, null, 2)
          .split("\n")
          .map((line) => "    " + line)
          .join("\n");
        return ind;
      })
      .join(",\n");
    parts.push(chunkText);
    if (i + 200 < msgs.length) parts.push(",\n");
  }
  parts.push(after);
  return new Blob(parts, { type: "application/json;charset=utf-8" });
}

/**
 * Packages all loaded chats (WhatsApp .txt + structured JSON + extracted media assets)
 * and a root manifest.json into a single downloadable ZIP archive via JSZip.
 */
export async function exportAllChatsZip(chatEntries, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "Backup ZIP export cancelled.");
  if (!Array.isArray(chatEntries) || chatEntries.length === 0) {
    throw new Error("No loaded chats available to export.");
  }

  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const zip = new JSZip();
  const usedFolders = new Set();
  const exportedAt = new Date().toISOString();
  const manifestChats = [];

  let totalMediaPacked = 0;
  let totalMediaSkipped = 0;
  let totalMessages = 0;

  if (onProgress) onProgress({ stage: "prepare", percent: 5 });

  for (let i = 0; i < chatEntries.length; i++) {
    throwIfAborted(signal, "Backup ZIP export cancelled.");
    const entry = chatEntries[i];
    const folderSlug = dedupeArchiveName(sanitizeFileSlug(entry.name || `chat-${i + 1}`), usedFolders);
    const chatFolder = zip.folder(folderSlug);
    const safeTitle = sanitizeArchiveEntryName(entry.name || folderSlug, folderSlug);

    const txtFileName = `WhatsApp Chat with ${safeTitle}.txt`;
    const jsonFileName = "chat-structured.json";

    chatFolder.file(txtFileName, entry.txtBlob instanceof Blob ? entry.txtBlob : String(entry.txtContent || ""), {
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });

    const jsonData = entry.jsonBlob instanceof Blob
      ? entry.jsonBlob
      : buildJsonBlobFromPayload(entry.jsonPayload || {});
    chatFolder.file(jsonFileName, jsonData, {
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });

    const mediaList = Array.isArray(entry.mediaItems) ? entry.mediaItems : [];
    const usedMediaNames = new Set();
    const packedFiles = [];
    const mediaFolder = mediaList.length > 0 ? chatFolder.folder("media") : null;

    for (let mIdx = 0; mIdx < mediaList.length; mIdx++) {
      throwIfAborted(signal, "Backup ZIP export cancelled.");
      const media = mediaList[mIdx];
      try {
        const bytes = await readMediaBytes(media);
        throwIfAborted(signal, "Backup ZIP export cancelled.");
        if (!bytes) {
          totalMediaSkipped++;
          continue;
        }
        const rawName = sanitizeArchiveEntryName(media.name || `attachment-${mIdx + 1}`);
        const uniqueName = dedupeArchiveName(rawName, usedMediaNames);
        const ext = (uniqueName.split(".").pop() || "").toLowerCase();
        const useStore = ALREADY_COMPRESSED_EXTS.has(ext);
        mediaFolder.file(
          uniqueName,
          bytes,
          useStore
            ? { compression: "STORE" }
            : { compression: "DEFLATE", compressionOptions: { level: 6 } }
        );
        packedFiles.push({
          name: uniqueName,
          path: `${folderSlug}/media/${uniqueName}`,
          mimeType: media.mime || "application/octet-stream",
          sizeBytes: bytes.byteLength
        });
        totalMediaPacked++;
      } catch (err) {
        if (err && err.name === "AbortError") throw err;
        totalMediaSkipped++;
      }
      if (mIdx % 15 === 0) {
        await yieldFrame();
      }
    }

    const msgCount = Number(entry.messageCount || 0);
    totalMessages += msgCount;

    manifestChats.push({
      name: entry.name || folderSlug,
      folder: folderSlug,
      whatsappTxt: `${folderSlug}/${txtFileName}`,
      structuredJson: `${folderSlug}/${jsonFileName}`,
      messageCount: msgCount,
      starredCount: Number(entry.starredCount || 0),
      participantsCount: Number(entry.participantsCount || 0),
      mediaFilesCount: packedFiles.length,
      mediaFiles: packedFiles
    });

    if (onProgress) {
      const prepPct = 5 + Math.round(((i + 1) / chatEntries.length) * 35);
      onProgress({ stage: "prepare", percent: prepPct });
    }
  }

  throwIfAborted(signal, "Backup ZIP export cancelled.");
  const manifest = {
    schemaVersion: "1.0",
    generator: "WhatsApp Chat Viewer (Offline Client-Side Archive)",
    exportedAt,
    totals: {
      chats: manifestChats.length,
      messages: totalMessages,
      mediaFilesPacked: totalMediaPacked,
      mediaFilesSkipped: totalMediaSkipped
    },
    chats: manifestChats
  };

  zip.file("manifest.json", JSON.stringify(manifest, null, 2), {
    compression: "DEFLATE",
    compressionOptions: { level: 6 }
  });

  const blob = await zip.generateAsync(
    {
      type: "blob",
      platform: "UNIX",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    },
    (metadata) => {
      throwIfAborted(signal, "Backup ZIP export cancelled.");
      if (onProgress) {
        const pct = 40 + Math.round((metadata.percent || 0) * 0.6);
        onProgress({ stage: "compress", percent: Math.min(99, pct) });
      }
    }
  );

  throwIfAborted(signal, "Backup ZIP export cancelled.");
  const stamp = exportedAt.slice(0, 10);
  const fileName = chatEntries.length === 1
    ? `${sanitizeFileSlug(chatEntries[0].name)}-full-backup-${stamp}.zip`
    : `whatsapp-all-chats-backup-${stamp}.zip`;

  if (options.download !== false && typeof document !== "undefined") {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  if (onProgress) onProgress({ stage: "done", percent: 100 });

  return {
    fileName,
    sizeBytes: blob.size,
    chatCount: manifestChats.length,
    messageCount: totalMessages,
    mediaCount: totalMediaPacked,
    skippedMediaCount: totalMediaSkipped,
    blob
  };
}

/**
 * Formats starred/bookmarked messages into a clean human-readable summary list (.txt or .md).
 */
export function formatStarredSummary(chatMeta, starredItems, format = "txt") {
  const items = Array.isArray(starredItems) ? starredItems : [];
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");
  const isMd = format === "md";
  const exportedAt = new Date().toLocaleString();
  const uniqueSenders = new Set(items.map((x) => x.sender).filter(Boolean)).size;
  const attachmentCount = items.filter((x) => Boolean(x.attachmentName)).length;
  const lines = [];

  if (isMd) {
    lines.push(`# Starred Messages — ${chatName}`);
    lines.push("");
    lines.push(`> **${items.length}** bookmarked ${items.length === 1 ? "message" : "messages"} · **${uniqueSenders}** ${uniqueSenders === 1 ? "sender" : "senders"}${attachmentCount ? ` · **${attachmentCount}** ${attachmentCount === 1 ? "attachment" : "attachments"}` : ""} · Exported ${exportedAt}`);
    lines.push("");
  } else {
    lines.push(`STARRED & BOOKMARKED MESSAGES — ${chatName.toUpperCase()}`);
    lines.push("=".repeat(Math.min(72, Math.max(36, chatName.length + 32))));
    lines.push(`Total Starred: ${items.length}  |  Senders: ${uniqueSenders}${attachmentCount ? `  |  Attachments: ${attachmentCount}` : ""}  |  Exported: ${exportedAt}`);
    lines.push("");
  }

  let currentDate = "";
  items.forEach((item, idx) => {
    const dateStr = item.date || "Undated";
    if (dateStr !== currentDate) {
      currentDate = dateStr;
      if (isMd) {
        lines.push(`## ${currentDate}`);
        lines.push("");
      } else {
        lines.push(`--- ${currentDate} ---`);
      }
    }

    const sender = item.sender || "Unknown";
    const time = item.time || "";
    const text = String(item.text || "").trim();
    const att = item.attachmentName ? String(item.attachmentName) : "";
    const reactions = Array.isArray(item.reactions) && item.reactions.length
      ? item.reactions.map((r) => `${r.emoji}${r.sender ? ` (${r.sender})` : ""}`).join(", ")
      : "";

    if (isMd) {
      lines.push(`### ${idx + 1}. ${sender}${time ? ` · \`${time}\`` : ""}`);
      if (att) lines.push(`- **Attachment:** \`${att}\`${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`);
      if (text) {
        text.split("\n").forEach((l) => lines.push(l ? `> ${l}` : ">"));
      }
      if (reactions) lines.push(`- **Reactions:** ${reactions}`);
      lines.push("");
    } else {
      lines.push(`[${idx + 1}] ${sender}${time ? ` (${time})` : ""}`);
      if (att) lines.push(`    Attachment: ${att}${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`);
      if (text) {
        text.split("\n").forEach((l) => lines.push(`    ${l}`));
      }
      if (reactions) lines.push(`    Reactions: ${reactions}`);
      lines.push("");
    }
  });

  if (items.length === 0) {
    lines.push("No starred messages in this chat.");
    lines.push("");
  }

  return lines.join("\n");
}

/**
 * Generates a cleanly formatted multi-page PDF document containing only starred/bookmarked messages.
 */
export async function exportStarredPdf(chatMeta, starredItems, options = {}) {
  const signal = options.signal || null;
  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  throwIfAborted(signal, "Starred PDF export cancelled.");
  const items = Array.isArray(starredItems) ? starredItems : [];
  if (items.length === 0) {
    throw new Error("No starred messages to export.");
  }

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentW = pageW - margin * 2;
  let y = 0;

  const ensureSpace = (neededMm) => {
    if (y + neededMm > pageH - 18) {
      doc.addPage();
      y = 18;
      return true;
    }
    return false;
  };

  // Top WhatsApp emerald accent strip
  doc.setFillColor(0, 128, 105);
  doc.rect(0, 0, pageW, 3.5, "F");

  y = 15;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16.5);
  doc.setTextColor(17, 27, 33);
  doc.text("Starred & Bookmarked Messages", margin, y);

  const nowStr = new Date().toLocaleString();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated ${asciiSafe(nowStr)}`, pageW - margin, y, { align: "right" });

  y += 6;
  const chatName = (chatMeta && chatMeta.name) || "WhatsApp Chat";
  const dates = items.map((i) => i.date).filter(Boolean);
  const spanLabel = dates.length > 1 && dates[0] !== dates[dates.length - 1]
    ? `${dates[0]} to ${dates[dates.length - 1]}`
    : (dates[0] || "All dates");
  drawSmartPdfLine(doc, `${chatName}  |  ${spanLabel}`, margin, y, {
    fontSize: 10,
    fontStyle: "normal",
    color: [71, 85, 105]
  });

  y += 6;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageW - margin, y);

  // Executive KPI Strip
  y += 6;
  const uniqueSenders = new Set(items.map((x) => x.sender).filter(Boolean)).size;
  const attachCount = items.filter((x) => Boolean(x.attachmentName)).length;
  const reactCount = items.reduce((acc, x) => acc + (Array.isArray(x.reactions) ? x.reactions.length : 0), 0);

  const kpis = [
    { label: "STARRED MESSAGES", value: String(items.length) },
    { label: "UNIQUE SENDERS", value: String(uniqueSenders) },
    { label: "ATTACHMENTS", value: String(attachCount) },
    { label: "REACTIONS", value: String(reactCount) }
  ];
  const cardGap = 3.5;
  const cardW = (contentW - cardGap * 3) / 4;
  const cardH = 16;

  kpis.forEach((k, idx) => {
    const x = margin + idx * (cardW + cardGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, y, cardW, cardH, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12.5);
    doc.setTextColor(0, 128, 105);
    doc.text(k.value, x + 3.5, y + 8);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(k.label, x + 3.5, y + 13);
  });

  y += cardH + 9;

  // Render starred items grouped by date
  let lastDate = "";
  const lineHeight = 4.5;
  let lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    const dateStr = item.date || "Undated";
    if (dateStr !== lastDate) {
      lastDate = dateStr;
      ensureSpace(24);
      doc.setFillColor(235, 246, 243);
      doc.roundedRect(margin, y, contentW, 6.5, 1.5, 1.5, "F");
      drawSmartPdfLine(doc, dateStr, margin + 3, y + 4.4, {
        fontSize: 8.5,
        fontStyle: "bold",
        color: [0, 110, 90]
      });
      y += 9.5;
    }

    const senderText = String(item.sender || "Unknown");
    const timeText = asciiSafe(item.time || "");
    const cleanText = item.text && String(item.text).trim() ? String(item.text).trim() : "";
    const wrappedLines = cleanText ? wrapSmartPdfLines(doc, cleanText, contentW - 10, 9.2, "normal") : [];
    const hasAtt = Boolean(item.attachmentName);
    const reactSummary = Array.isArray(item.reactions) && item.reactions.length
      ? item.reactions.map((r) => `${r.emoji}${r.sender ? ` (${r.sender})` : ""}`).join(" · ")
      : "";

    // Estimate header + initial chunk height so we don't orphan a sender header at bottom of page
    const minCardHeight = 10 + (hasAtt ? 5 : 0) + (wrappedLines.length ? Math.min(3, wrappedLines.length) * lineHeight : 0);
    ensureSpace(minCardHeight);

    // Left emerald accent bar marker + sender/time row
    doc.setFillColor(0, 168, 132);
    doc.rect(margin, y, 1.3, 5.5, "F");

    drawSmartPdfLine(doc, `#${idx + 1}  ${senderText}`, margin + 4, y + 4, {
      fontSize: 9.5,
      fontStyle: "bold",
      color: [17, 27, 33]
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(timeText, pageW - margin - 2, y + 4, { align: "right" });
    y += 7;

    if (hasAtt) {
      ensureSpace(6);
      const attLabel = `Attachment: ${item.attachmentName}${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`;
      drawSmartPdfLine(doc, attLabel.slice(0, 92), margin + 4, y + 3.2, {
        fontSize: 8.2,
        fontStyle: "bold",
        color: [0, 128, 105]
      });
      y += 5.2;
    }

    if (wrappedLines.length > 0) {
      for (const line of wrappedLines) {
        ensureSpace(lineHeight + 1.5);
        if (line.text) {
          drawSmartPdfLine(doc, line, margin + 4, y + 3.2, {
            fontSize: 9.2,
            fontStyle: "normal",
            color: [30, 41, 59]
          });
        }
        y += line.text ? lineHeight : 2.6;
      }
    }

    if (reactSummary) {
      ensureSpace(5.5);
      drawSmartPdfLine(doc, `Reactions: ${reactSummary}`, margin + 4, y + 3, {
        fontSize: 8,
        fontStyle: "italic",
        color: [100, 116, 139]
      });
      y += 4.8;
    }

    y += 2;
    doc.setDrawColor(235, 240, 244);
    doc.setLineWidth(0.25);
    doc.line(margin, y, pageW - margin, y);
    y += 4;

    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (idx > 0 && (idx % 45 === 0 || nowMs - lastYieldAt >= 28)) {
      throwIfAborted(signal, "Starred PDF export cancelled.");
      if (onProgress) {
        onProgress({ processed: idx, total: items.length, percent: 10 + Math.round((idx / items.length) * 85) });
      }
      await yieldFrame();
      throwIfAborted(signal, "Starred PDF export cancelled.");
      lastYieldAt = typeof performance !== "undefined" ? performance.now() : Date.now();
    }
  }

  // Page footers
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageH - 12, pageW - margin, pageH - 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 134, 145);
    doc.text("WhatsApp Chat Viewer  |  Starred Messages Summary (Offline Client-Side PDF)", margin, pageH - 7.5);
    doc.text(`Page ${p} of ${pageCount}`, pageW - margin, pageH - 7.5, { align: "right" });
  }

  throwIfAborted(signal, "Starred PDF export cancelled.");
  const fileName = `${sanitizeFileSlug(chatName)}-starred-messages.pdf`;
  if (options.download !== false && typeof document !== "undefined") {
    doc.save(fileName);
  }
  return {
    fileName,
    pageCount,
    itemCount: items.length,
    outputBytes: options.download === false ? doc.output("arraybuffer").byteLength : undefined
  };
}

const OPUS_EXTS = new Set(["opus", "ogg", "oga"]);

function isOpusTrack(track) {
  const name = String((track && track.name) || "").toLowerCase();
  const ext = name.includes(".") ? name.split(".").pop() : "";
  const mime = String((track && track.mime) || "").toLowerCase();
  return OPUS_EXTS.has(ext) || mime.includes("opus") || mime.includes("ogg");
}

/**
 * Bundles OPUS (and/or all audio) voice notes from the active chat into a single
 * downloadable ZIP archive via JSZip, complete with a structured voice-notes-manifest.json.
 */
export async function exportVoiceNotesZip(chatMeta, voiceTracks, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "Voice notes export cancelled.");
  const allTracks = Array.isArray(voiceTracks) ? voiceTracks : [];
  const opusOnly = Boolean(options.opusOnly);
  const selected = opusOnly ? allTracks.filter(isOpusTrack) : allTracks;

  if (selected.length === 0) {
    throw new Error(
      opusOnly
        ? "No OPUS voice notes found in the active chat."
        : "No voice notes found in the active chat."
    );
  }

  const onProgress = typeof options.onProgress === "function" ? options.onProgress : null;
  const zip = new JSZip();
  const exportedAt = new Date().toISOString();
  const chatName = String((chatMeta && chatMeta.name) || "WhatsApp Chat");
  const slug = sanitizeFileSlug(chatName);
  const usedNames = new Set();
  const manifestTracks = [];

  let packedCount = 0;
  let opusPackedCount = 0;
  let skippedCount = 0;
  let totalRawBytes = 0;

  if (onProgress) onProgress({ stage: "prepare", percent: 5 });

  const padWidth = Math.max(2, String(selected.length).length);

  for (let i = 0; i < selected.length; i++) {
    throwIfAborted(signal, "Voice notes export cancelled.");
    const track = selected[i];
    try {
      let bytes = null;
      if (track && track.bytes instanceof ArrayBuffer) {
        bytes = track.bytes;
      } else if (track && ArrayBuffer.isView(track.bytes)) {
        bytes = track.bytes.buffer.slice(track.bytes.byteOffset, track.bytes.byteOffset + track.bytes.byteLength);
      } else {
        bytes = await readMediaBytes(track);
      }
      throwIfAborted(signal, "Voice notes export cancelled.");

      if (!bytes) {
        skippedCount++;
        continue;
      }

      const origName = sanitizeArchiveEntryName(track.name || `voice-note-${i + 1}.opus`, `voice-note-${i + 1}.opus`);
      const prefix = String(i + 1).padStart(padWidth, "0");
      const numberedName = `${prefix}_${origName}`;
      const archiveFile = dedupeArchiveName(numberedName, usedNames);
      const ext = (archiveFile.includes(".") ? archiveFile.split(".").pop() : "").toLowerCase();
      const useStore = ALREADY_COMPRESSED_EXTS.has(ext);

      zip.file(
        archiveFile,
        bytes,
        useStore
          ? { compression: "STORE" }
          : { compression: "DEFLATE", compressionOptions: { level: 6 } }
      );

      packedCount++;
      totalRawBytes += bytes.byteLength;
      if (isOpusTrack(track)) opusPackedCount++;

      manifestTracks.push({
        index: i + 1,
        archiveFile,
        originalName: track.name || origName,
        extension: ext || "audio",
        mimeType: track.mime || (OPUS_EXTS.has(ext) ? "audio/ogg; codecs=opus" : "audio/mpeg"),
        isOpus: isOpusTrack(track),
        sender: track.sender || "Unknown",
        date: track.date || "",
        time: track.time || "",
        durationSec: Number.isFinite(track.durationSec) ? Math.round(track.durationSec * 10) / 10 : null,
        sizeBytes: bytes.byteLength
      });
    } catch (err) {
      if (err && err.name === "AbortError") throw err;
      skippedCount++;
    }

    if (onProgress) {
      const prepPct = 5 + Math.round(((i + 1) / selected.length) * 40);
      onProgress({ stage: "prepare", percent: prepPct });
    }
    if (i % 12 === 0) {
      await yieldFrame();
    }
  }

  throwIfAborted(signal, "Voice notes export cancelled.");
  if (packedCount === 0) {
    throw new Error("Could not read audio data for any voice notes in this chat.");
  }

  const manifest = {
    schemaVersion: "1.0",
    generator: "WhatsApp Chat Viewer (Offline Client-Side Voice Archive)",
    chatName,
    exportedAt,
    opusOnly,
    totals: {
      voiceNotesPacked: packedCount,
      opusVoiceNotes: opusPackedCount,
      skipped: skippedCount,
      totalAudioBytes: totalRawBytes
    },
    tracks: manifestTracks
  };

  zip.file("voice-notes-manifest.json", JSON.stringify(manifest, null, 2), {
    compression: "DEFLATE",
    compressionOptions: { level: 6 }
  });

  const blob = await zip.generateAsync(
    {
      type: "blob",
      platform: "UNIX",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    },
    (metadata) => {
      throwIfAborted(signal, "Voice notes export cancelled.");
      if (onProgress) {
        const pct = 45 + Math.round((metadata.percent || 0) * 0.54);
        onProgress({ stage: "compress", percent: Math.min(99, pct) });
      }
    }
  );

  throwIfAborted(signal, "Voice notes export cancelled.");
  const stamp = exportedAt.slice(0, 10);
  const allOpus = opusOnly || opusPackedCount === packedCount;
  const fileName = allOpus
    ? `${slug}-opus-voice-notes-${stamp}.zip`
    : `${slug}-voice-notes-${stamp}.zip`;

  if (options.download !== false && typeof document !== "undefined") {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  if (onProgress) onProgress({ stage: "done", percent: 100 });

  return {
    fileName,
    sizeBytes: blob.size,
    trackCount: packedCount,
    opusCount: opusPackedCount,
    skippedCount,
    blob
  };
}

/**
 * Packages an array of { name, content } entries (such as .json + .md) into a compressed .zip archive.
 */
export async function exportFilesAsZip(entries, zipFileName, options = {}) {
  const signal = options.signal || null;
  throwIfAborted(signal, "Archive export cancelled.");
  const list = Array.isArray(entries) ? entries.filter((e) => e && e.name && e.content != null) : [];
  if (list.length === 0) {
    throw new Error("No files available to bundle.");
  }
  const zip = new JSZip();
  for (const entry of list) {
    throwIfAborted(signal, "Archive export cancelled.");
    const cleanName = sanitizeArchiveEntryName(entry.name, "export.txt");
    zip.file(cleanName, entry.content, {
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });
  }
  const blob = await zip.generateAsync(
    {
      type: "blob",
      platform: "UNIX",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    },
    () => {
      throwIfAborted(signal, "Archive export cancelled.");
    }
  );
  throwIfAborted(signal, "Archive export cancelled.");
  const safeZipName = sanitizeArchiveEntryName(zipFileName || "chat-export-bundle.zip", "chat-export-bundle.zip");
  if (options.download !== false && typeof document !== "undefined") {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeZipName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  return {
    fileName: safeZipName,
    sizeBytes: blob.size,
    fileCount: list.length,
    blob
  };
}



