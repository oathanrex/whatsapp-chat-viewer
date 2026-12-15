import { jsPDF } from "jspdf";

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

  // Top Active Participants Table
  ensureSpace(26);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(17, 27, 33);
  doc.text("Top Active Participants", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`${stats.participants.length} total`, pageW - margin, y, { align: "right" });
  y += 4.5;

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
