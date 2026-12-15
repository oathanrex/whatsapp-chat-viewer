import { jsPDF } from "jspdf";
import JSZip from "jszip";

function sanitizeFileSlug(name) {
  return (String(name || "whatsapp-chat")
    .replace(/[^a-z0-9_\-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()) || "whatsapp-chat";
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
          URL.revokeObjectURL(url);
          resolve({ dataUrl: canvas.toDataURL("image/png"), width, height });
        } catch {
          URL.revokeObjectURL(url);
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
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

export async function exportPdfReport(stats, chat, topWords = [], chartHostEl = null) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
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
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(17, 27, 33);
  doc.text(asciiSafe(chat.name), margin, y);

  const nowStr = new Date().toLocaleString();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated ${asciiSafe(nowStr)}`, pageW - margin, y, { align: "right" });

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
    let chartImg = await captureRechartsSvgToPng(chartHostEl);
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

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.3);
      doc.setTextColor(30, 41, 59);
      doc.text(asciiSafe(p.name).slice(0, 20), margin + 5, y + 3.1);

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
    doc.setFont("helvetica", "bold");
    doc.setTextColor(17, 27, 33);
    doc.text(asciiSafe(p.name).slice(0, 36), margin + 15, y + 3.8);
    doc.setFont("helvetica", "normal");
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
        doc.setFont("helvetica", "bold");
        doc.setTextColor(17, 27, 33);
        doc.text(asciiSafe(item.word).slice(0, 22), x + 9, y + 3.2);
        doc.setFont("helvetica", "normal");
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

  const fileName = `${sanitizeFileSlug(chat.name)}-stats-report.pdf`;
  doc.save(fileName);
  return fileName;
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

/**
 * Packages all loaded chats (WhatsApp .txt + structured JSON + extracted media assets)
 * and a root manifest.json into a single downloadable ZIP archive via JSZip.
 */
export async function exportAllChatsZip(chatEntries, options = {}) {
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
    const entry = chatEntries[i];
    const folderSlug = dedupeArchiveName(sanitizeFileSlug(entry.name || `chat-${i + 1}`), usedFolders);
    const chatFolder = zip.folder(folderSlug);
    const safeTitle = sanitizeArchiveEntryName(entry.name || folderSlug, folderSlug);

    const txtFileName = `WhatsApp Chat with ${safeTitle}.txt`;
    const jsonFileName = "chat-structured.json";

    chatFolder.file(txtFileName, String(entry.txtContent || ""), {
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });

    chatFolder.file(jsonFileName, JSON.stringify(entry.jsonPayload || {}, null, 2), {
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });

    const mediaList = Array.isArray(entry.mediaItems) ? entry.mediaItems : [];
    const usedMediaNames = new Set();
    const packedFiles = [];
    const mediaFolder = mediaList.length > 0 ? chatFolder.folder("media") : null;

    for (let mIdx = 0; mIdx < mediaList.length; mIdx++) {
      const media = mediaList[mIdx];
      try {
        const bytes = await readMediaBytes(media);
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
      } catch {
        totalMediaSkipped++;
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
      if (onProgress) {
        const pct = 40 + Math.round((metadata.percent || 0) * 0.6);
        onProgress({ stage: "compress", percent: Math.min(99, pct) });
      }
    }
  );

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
export function exportStarredPdf(chatMeta, starredItems, options = {}) {
  const items = Array.isArray(starredItems) ? starredItems : [];
  if (items.length === 0) {
    throw new Error("No starred messages to export.");
  }

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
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
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`${asciiSafe(chatName)}  |  ${asciiSafe(spanLabel)}`, margin, y);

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

  items.forEach((item, idx) => {
    const dateStr = item.date || "Undated";
    if (dateStr !== lastDate) {
      lastDate = dateStr;
      ensureSpace(14);
      doc.setFillColor(235, 246, 243);
      doc.roundedRect(margin, y, contentW, 6.5, 1.5, 1.5, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(0, 110, 90);
      doc.text(asciiSafe(dateStr), margin + 3, y + 4.4);
      y += 9.5;
    }

    const senderText = asciiSafe(item.sender || "Unknown");
    const timeText = asciiSafe(item.time || "");
    const cleanText = item.text && String(item.text).trim() ? asciiSafeMultiline(item.text) : "";
    const wrappedLines = cleanText ? doc.splitTextToSize(cleanText, contentW - 10) : [];
    const hasAtt = Boolean(item.attachmentName);
    const reactSummary = Array.isArray(item.reactions) && item.reactions.length
      ? `${item.reactions.length} ${item.reactions.length === 1 ? "reaction" : "reactions"}`
      : "";

    // Estimate header + initial chunk height so we don't orphan a sender header at bottom of page
    const minCardHeight = 10 + (hasAtt ? 5 : 0) + (wrappedLines.length ? Math.min(3, wrappedLines.length) * lineHeight : 0);
    ensureSpace(minCardHeight);

    // Left emerald accent bar marker + sender/time row
    doc.setFillColor(0, 168, 132);
    doc.rect(margin, y, 1.3, 5.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(17, 27, 33);
    doc.text(`#${idx + 1}  ${senderText}`, margin + 4, y + 4);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(timeText, pageW - margin - 2, y + 4, { align: "right" });
    y += 7;

    if (hasAtt) {
      ensureSpace(6);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(0, 128, 105);
      const attLabel = `Attachment: ${asciiSafe(item.attachmentName)}${item.attachmentSize ? ` (${asciiSafe(item.attachmentSize)})` : ""}`;
      doc.text(attLabel.slice(0, 92), margin + 4, y + 3.2);
      y += 5.2;
    }

    if (wrappedLines.length > 0) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.2);
      doc.setTextColor(30, 41, 59);
      for (const line of wrappedLines) {
        ensureSpace(lineHeight + 1.5);
        doc.text(line, margin + 4, y + 3.2);
        y += lineHeight;
      }
    }

    if (reactSummary) {
      ensureSpace(5.5);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(`* ${reactSummary}`, margin + 4, y + 3);
      y += 4.8;
    }

    y += 2;
    doc.setDrawColor(235, 240, 244);
    doc.setLineWidth(0.25);
    doc.line(margin, y, pageW - margin, y);
    y += 4;
  });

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

  const fileName = `${sanitizeFileSlug(chatName)}-starred-messages.pdf`;
  if (options.download !== false) {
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
    } catch {
      skippedCount++;
    }

    if (onProgress) {
      const prepPct = 5 + Math.round(((i + 1) / selected.length) * 40);
      onProgress({ stage: "prepare", percent: prepPct });
    }
  }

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
      if (onProgress) {
        const pct = 45 + Math.round((metadata.percent || 0) * 0.54);
        onProgress({ stage: "compress", percent: Math.min(99, pct) });
      }
    }
  );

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



