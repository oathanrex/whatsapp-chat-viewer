import React, { useState, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import {
  exportCsvReport,
  exportPdfReport,
  exportFullChatPdf,
  exportChatDocx,
  exportChatHtml,
  exportChatHtmlMediaZip,
  buildChatHtmlBlobParts,
  buildChatHtmlString,
  exportAllChatsZip,
  exportStarredPdf,
  formatStarredSummary,
  exportVoiceNotesZip,
  exportFilesAsZip
} from "./report-export.js";

const roots = new WeakMap();
let preferredChartType = "area";
let preferredAnalyticsTab = "overview";

const DAY_NAMES_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_NAMES_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ONE_DAY_MS = 86400000;

function formatHourShort(h) {
  if (h === 0) return "12a";
  if (h < 12) return `${h}a`;
  if (h === 12) return "12p";
  return `${h - 12}p`;
}

function formatHourRange(h) {
  const fmt = (hr) => {
    const mod = ((hr % 24) + 24) % 24;
    const suffix = mod >= 12 ? "PM" : "AM";
    const h12 = mod % 12 === 0 ? 12 : mod % 12;
    return `${h12} ${suffix}`;
  };
  return `${fmt(h)} – ${fmt(h + 1)}`;
}

function utcKeyFromTs(ts) {
  const d = new Date(ts);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatUtcHumanDate(ts) {
  const d = new Date(ts);
  return `${DAY_NAMES_SHORT[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function intensityLevel(count, maxVal) {
  if (!count || count <= 0 || !maxVal) return 0;
  const ratio = count / maxVal;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function TimelineTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="timeline-tooltip">
      <div className="timeline-tooltip-date">{item.date}</div>
      <div className="timeline-tooltip-row">
        <span>Messages</span>
        <strong>{Number(item.count).toLocaleString()}</strong>
      </div>
      {item.mediaCount > 0 && (
        <div className="timeline-tooltip-row">
          <span>Media &amp; files</span>
          <strong>{Number(item.mediaCount).toLocaleString()}</strong>
        </div>
      )}
      <div className="timeline-tooltip-row">
        <span>Active senders</span>
        <strong>{Number(item.participantsCount).toLocaleString()}</strong>
      </div>
      <div className="timeline-tooltip-hint">Click point to jump to date</div>
    </div>
  );
}

function HourlyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="timeline-tooltip">
      <div className="timeline-tooltip-date">{formatHourRange(item.hour)}</div>
      <div className="timeline-tooltip-row">
        <span>Messages</span>
        <strong>{Number(item.count).toLocaleString()} ({item.pct}%)</strong>
      </div>
      {item.mediaCount > 0 && (
        <div className="timeline-tooltip-row">
          <span>Media &amp; files</span>
          <strong>{Number(item.mediaCount).toLocaleString()}</strong>
        </div>
      )}
      {item.topSender && (
        <div className="timeline-tooltip-row">
          <span>Top sender</span>
          <strong>{item.topSender}</strong>
        </div>
      )}
    </div>
  );
}

function ActivityTimeline({ data, onSelectDate }) {
  const [chartType, setChartType] = useState(preferredChartType);
  const updateChartType = (next) => {
    preferredChartType = next;
    setChartType(next);
  };

  if (!data || data.length === 0) {
    return (
      <p className="stats-empty">
        No dated messages available to chart an activity timeline.
      </p>
    );
  }

  const handleChartClick = (state) => {
    if (!onSelectDate || !state) return;
    let clickedDate = null;
    if (state.activePayload && state.activePayload.length > 0) {
      clickedDate = state.activePayload[0].payload && state.activePayload[0].payload.date;
    } else if (state.activeLabel) {
      const match = data.find((d) => d.label === state.activeLabel || d.date === state.activeLabel);
      clickedDate = match ? match.date : null;
    }
    if (clickedDate) onSelectDate(clickedDate);
  };

  const peak = data.reduce((best, cur) => (cur.count > best.count ? cur : best), data[0]);
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const avg = (total / data.length).toFixed(1);

  return (
    <div className="timeline-widget">
      <div className="timeline-toolbar">
        <span className="stats-section-meta">
          Peak: {peak.date} ({peak.count} {peak.count === 1 ? "msg" : "msgs"}) · Avg {avg}/day
        </span>
        <div className="timeline-seg" role="group" aria-label="Chart style">
          <button
            type="button"
            className={`timeline-seg-btn${chartType === "area" ? " active" : ""}`}
            onClick={() => updateChartType("area")}
            aria-pressed={chartType === "area"}
          >
            Area
          </button>
          <button
            type="button"
            className={`timeline-seg-btn${chartType === "bar" ? " active" : ""}`}
            onClick={() => updateChartType("bar")}
            aria-pressed={chartType === "bar"}
          >
            Bars
          </button>
        </div>
      </div>

      <div className="timeline-canvas">
        <ResponsiveContainer width="100%" height={210} minWidth={0}>
          {chartType === "area" ? (
            <AreaChart
              data={data}
              margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
              onClick={handleChartClick}
              style={{ cursor: onSelectDate ? "pointer" : "default" }}
            >
              <defs>
                <linearGradient id="waActivityGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00a884" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#00a884" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                minTickGap={18}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                content={<TimelineTooltip />}
                cursor={{ stroke: "var(--accent)", strokeWidth: 1, strokeDasharray: "3 3" }}
              />
              <Area
                type="monotone"
                dataKey="count"
                name="Messages"
                stroke="#00a884"
                strokeWidth={2}
                fill="url(#waActivityGrad)"
                dot={data.length <= 2 ? { r: 4, fill: "#00a884", strokeWidth: 0 } : false}
                activeDot={{ r: 5, fill: "#00a884", stroke: "var(--panel)", strokeWidth: 2 }}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={data}
              margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
              onClick={handleChartClick}
              style={{ cursor: onSelectDate ? "pointer" : "default" }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                minTickGap={18}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip
                content={<TimelineTooltip />}
                cursor={{ fill: "var(--surface-hover)" }}
              />
              <Bar
                dataKey="count"
                name="Messages"
                fill="#00a884"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ActivityAnalyticsDashboard({
  records = [],
  participants = [],
  compact = false,
  onSelectDate,
  onOpenFullStats,
  onClose
}) {
  const [selectedSender, setSelectedSender] = useState("");
  const [activeTab, setActiveTab] = useState(preferredAnalyticsTab);
  const [selectedHour, setSelectedHour] = useState(null);
  const [inspectedCell, setInspectedCell] = useState(null);

  const switchTab = (next) => {
    preferredAnalyticsTab = next;
    setActiveTab(next);
    setInspectedCell(null);
  };

  const analytics = useMemo(() => {
    const filtered = selectedSender
      ? records.filter((r) => r.sender === selectedSender)
      : records;

    const total = filtered.length;
    const hourly = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      label: formatHourShort(hour),
      count: 0,
      mediaCount: 0,
      senderCounts: new Map(),
      pct: 0,
      topSender: ""
    }));
    const dowTotals = [0, 0, 0, 0, 0, 0, 0];
    const matrix = Array.from({ length: 7 }, () =>
      Array.from({ length: 24 }, () => ({ count: 0, mediaCount: 0, senderCounts: new Map() }))
    );
    const dayMap = new Map();
    let minTs = Infinity;
    let maxTs = -Infinity;
    let datedCount = 0;

    for (const r of filtered) {
      const h = r.hour;
      const validHour = typeof h === "number" && h >= 0 && h <= 23;
      const validTs = typeof r.ts === "number" && Number.isFinite(r.ts) && r.ts < Number.MAX_SAFE_INTEGER;

      if (validHour) {
        const hb = hourly[h];
        hb.count++;
        if (r.hasMedia) hb.mediaCount++;
        if (r.sender) hb.senderCounts.set(r.sender, (hb.senderCounts.get(r.sender) || 0) + 1);
      }

      if (validTs) {
        datedCount++;
        if (r.ts < minTs) minTs = r.ts;
        if (r.ts > maxTs) maxTs = r.ts;
        const dow = new Date(r.ts).getUTCDay();
        dowTotals[dow]++;

        if (validHour) {
          const cell = matrix[dow][h];
          cell.count++;
          if (r.hasMedia) cell.mediaCount++;
          if (r.sender) cell.senderCounts.set(r.sender, (cell.senderCounts.get(r.sender) || 0) + 1);
        }

        const key = utcKeyFromTs(r.ts);
        if (!dayMap.has(key)) {
          dayMap.set(key, {
            key,
            ts: r.ts,
            rawDate: r.date,
            count: 0,
            mediaCount: 0,
            hourCounts: new Array(24).fill(0)
          });
        }
        const dayObj = dayMap.get(key);
        dayObj.count++;
        if (r.hasMedia) dayObj.mediaCount++;
        if (validHour) dayObj.hourCounts[h]++;
      }
    }

    let peakHourObj = hourly[0];
    let maxHourCount = 0;
    for (const hb of hourly) {
      hb.pct = total > 0 ? Math.round((hb.count / total) * 1000) / 10 : 0;
      let bestSender = "";
      let bestSenderCount = 0;
      for (const [s, c] of hb.senderCounts.entries()) {
        if (c > bestSenderCount) {
          bestSenderCount = c;
          bestSender = s;
        }
      }
      hb.topSender = bestSender;
      if (hb.count > maxHourCount) {
        maxHourCount = hb.count;
        peakHourObj = hb;
      }
    }

    // Time-of-day blocks
    const blocks = [
      { id: "night", label: "Late Night", range: "12 AM – 5 AM", hours: [0, 1, 2, 3, 4, 5], count: 0 },
      { id: "morning", label: "Morning", range: "6 AM – 11 AM", hours: [6, 7, 8, 9, 10, 11], count: 0 },
      { id: "afternoon", label: "Afternoon", range: "12 PM – 5 PM", hours: [12, 13, 14, 15, 16, 17], count: 0 },
      { id: "evening", label: "Evening", range: "6 PM – 11 PM", hours: [18, 19, 20, 21, 22, 23], count: 0 }
    ];
    for (const b of blocks) {
      b.count = b.hours.reduce((sum, hr) => sum + hourly[hr].count, 0);
      b.pct = total > 0 ? Math.round((b.count / total) * 100) : 0;
    }

    let busiestDowIdx = 0;
    for (let i = 1; i < 7; i++) {
      if (dowTotals[i] > dowTotals[busiestDowIdx]) busiestDowIdx = i;
    }
    const busiestDowCount = dowTotals[busiestDowIdx];
    const busiestDowPct = datedCount > 0 ? Math.round((busiestDowCount / datedCount) * 100) : 0;

    let maxMatrixCount = 0;
    const matrixFlat = matrix.map((row, dow) =>
      row.map((cell, hour) => {
        if (cell.count > maxMatrixCount) maxMatrixCount = cell.count;
        let topSender = "";
        let topCount = 0;
        for (const [s, c] of cell.senderCounts.entries()) {
          if (c > topCount) {
            topCount = c;
            topSender = s;
          }
        }
        return { dow, hour, count: cell.count, mediaCount: cell.mediaCount, topSender };
      })
    );

    // Longest consecutive active day streak
    const sortedDayTs = [...dayMap.values()].map((d) => d.ts).sort((a, b) => a - b);
    let longestStreak = sortedDayTs.length > 0 ? 1 : 0;
    let currentStreak = sortedDayTs.length > 0 ? 1 : 0;
    for (let i = 1; i < sortedDayTs.length; i++) {
      const diffDays = Math.round((sortedDayTs[i] - sortedDayTs[i - 1]) / ONE_DAY_MS);
      if (diffDays === 1) {
        currentStreak++;
        if (currentStreak > longestStreak) longestStreak = currentStreak;
      } else if (diffDays > 1) {
        currentStreak = 1;
      }
    }

    // Build calendar heatmap weeks (smart window: min 12 weeks, max 26 weeks ending on latest chat day)
    let weeks = [];
    let monthTicks = [];
    let maxDayCount = 0;
    for (const d of dayMap.values()) {
      if (d.count > maxDayCount) maxDayCount = d.count;
    }

    if (sortedDayTs.length > 0 && Number.isFinite(minTs) && Number.isFinite(maxTs)) {
      const endDate = new Date(maxTs);
      const endDow = endDate.getUTCDay();
      const gridEndTs = maxTs + (6 - endDow) * ONE_DAY_MS;

      const spanDays = Math.max(1, Math.round((maxTs - minTs) / ONE_DAY_MS) + 1);
      const rawWeeks = Math.ceil((spanDays + new Date(minTs).getUTCDay()) / 7);
      const totalWeeks = Math.max(12, Math.min(26, rawWeeks));
      const gridStartTs = gridEndTs - (totalWeeks * 7 - 1) * ONE_DAY_MS;

      let lastMonthSeen = -1;
      for (let w = 0; w < totalWeeks; w++) {
        const col = [];
        let colMonthLabel = "";
        for (let dIdx = 0; dIdx < 7; dIdx++) {
          const ts = gridStartTs + (w * 7 + dIdx) * ONE_DAY_MS;
          const dt = new Date(ts);
          const mIdx = dt.getUTCMonth();
          if (dIdx === 0 && mIdx !== lastMonthSeen) {
            colMonthLabel = MONTH_NAMES[mIdx];
            lastMonthSeen = mIdx;
          }
          const key = utcKeyFromTs(ts);
          const found = dayMap.get(key);
          let peakHr = -1;
          if (found) {
            let bestH = 0;
            for (let hr = 0; hr < 24; hr++) {
              if (found.hourCounts[hr] > bestH) {
                bestH = found.hourCounts[hr];
                peakHr = hr;
              }
            }
          }
          col.push({
            key,
            ts,
            rawDate: found ? found.rawDate : "",
            humanDate: formatUtcHumanDate(ts),
            count: found ? found.count : 0,
            mediaCount: found ? found.mediaCount : 0,
            peakHour: peakHr,
            inFuture: ts > maxTs
          });
        }
        weeks.push(col);
        monthTicks.push(colMonthLabel);
      }
    }

    const activeDays = dayMap.size;
    const avgPerActiveDay = activeDays > 0 ? (datedCount / activeDays).toFixed(1) : "0";

    return {
      total,
      datedCount,
      activeDays,
      avgPerActiveDay,
      hourly,
      maxHourCount,
      peakHourObj,
      blocks,
      busiestDowIdx,
      busiestDowCount,
      busiestDowPct,
      longestStreak,
      matrixFlat,
      maxMatrixCount,
      weeks,
      monthTicks,
      maxDayCount
    };
  }, [records, selectedSender]);

  if (!records || records.length === 0) {
    return (
      <div className="analytics-dashboard analytics-empty-wrap">
        <p className="stats-empty">
          Load a WhatsApp backup with timestamped messages to explore peak messaging hours and daily activity heatmaps.
        </p>
      </div>
    );
  }

  const activeHourDetail = selectedHour !== null ? analytics.hourly[selectedHour] : null;
  const chartHeight = compact ? 156 : 196;

  const renderPeakHoursSection = () => (
    <div className="analytics-panel">
      <div className="analytics-panel-head">
        <div>
          <h4 className="analytics-panel-title">Peak Messaging Hours</h4>
          <span className="analytics-panel-sub">
            24-hour message distribution · Peak: {formatHourRange(analytics.peakHourObj.hour)} ({analytics.peakHourObj.count} {analytics.peakHourObj.count === 1 ? "msg" : "msgs"})
          </span>
        </div>
        {activeHourDetail && (
          <button
            type="button"
            className="analytics-clear-btn"
            onClick={() => setSelectedHour(null)}
          >
            Reset hour
          </button>
        )}
      </div>

      <div className="analytics-chart-wrap">
        <ResponsiveContainer width="100%" height={chartHeight} minWidth={0}>
          <BarChart
            data={analytics.hourly}
            margin={{ top: 6, right: 6, left: -20, bottom: 0 }}
            onClick={(state) => {
              if (state && state.activePayload && state.activePayload[0]) {
                const hr = state.activePayload[0].payload.hour;
                setSelectedHour((prev) => (prev === hr ? null : hr));
              }
            }}
            style={{ cursor: "pointer" }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted)", fontSize: 10.5 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              interval={compact ? 2 : 1}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "var(--muted)", fontSize: 10.5 }}
              axisLine={false}
              tickLine={false}
              width={38}
            />
            <Tooltip content={<HourlyTooltip />} cursor={{ fill: "var(--surface-hover)" }} />
            <Bar dataKey="count" name="Messages" radius={[4, 4, 0, 0]} maxBarSize={22}>
              {analytics.hourly.map((entry) => {
                const isPeak = entry.count > 0 && entry.hour === analytics.peakHourObj.hour;
                const isSelected = selectedHour === entry.hour;
                const dimmed = selectedHour !== null && !isSelected;
                const fill = isSelected
                  ? "#38bdf8"
                  : isPeak
                    ? "#00c896"
                    : "rgba(0, 168, 132, 0.56)";
                return (
                  <Cell
                    key={`hr-${entry.hour}`}
                    fill={fill}
                    fillOpacity={dimmed ? 0.28 : 1}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {activeHourDetail ? (
        <div className="analytics-inspector-bar">
          <strong>{formatHourRange(activeHourDetail.hour)}</strong>
          <span>{activeHourDetail.count.toLocaleString()} msgs ({activeHourDetail.pct}%)</span>
          {activeHourDetail.mediaCount > 0 && <span>· {activeHourDetail.mediaCount} media</span>}
          {activeHourDetail.topSender && <span>· Top: {activeHourDetail.topSender}</span>}
        </div>
      ) : (
        <div className="analytics-timeblocks">
          {analytics.blocks.map((b) => (
            <div className="analytics-timeblock" key={b.id} title={`${b.label} (${b.range})`}>
              <span className="analytics-timeblock-lbl">{b.label}</span>
              <span className="analytics-timeblock-val">
                {b.count.toLocaleString()}
                <small>{b.pct}%</small>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderDailyHeatmapSection = () => (
    <div className="analytics-panel">
      <div className="analytics-panel-head">
        <div>
          <h4 className="analytics-panel-title">Daily Activity Heatmap</h4>
          <span className="analytics-panel-sub">
            {analytics.activeDays} active {analytics.activeDays === 1 ? "day" : "days"} · Click a shaded day to jump in chat
          </span>
        </div>
        <div className="heatmap-legend" aria-label="Activity intensity scale">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lv) => (
            <span key={lv} className={`hm-swatch hm-lv-${lv}`} aria-hidden="true" />
          ))}
          <span>More</span>
        </div>
      </div>

      {analytics.weeks.length === 0 ? (
        <p className="stats-empty">No valid calendar dates found in this backup.</p>
      ) : (
        <div className="heatmap-scroll">
          <div className="heatmap-months-row">
            <span className="heatmap-day-spacer" aria-hidden="true" />
            <div
              className="heatmap-months-grid"
              style={{ gridTemplateColumns: `repeat(${analytics.weeks.length}, minmax(11px, 1fr))` }}
            >
              {analytics.monthTicks.map((lbl, idx) => (
                <span className="heatmap-month-lbl" key={`m-${idx}`}>{lbl}</span>
              ))}
            </div>
          </div>

          <div className="heatmap-body">
            <div className="heatmap-weekdays" aria-hidden="true">
              <span></span>
              <span>Mon</span>
              <span></span>
              <span>Wed</span>
              <span></span>
              <span>Fri</span>
              <span></span>
            </div>
            <div
              className="heatmap-weeks-grid"
              style={{ gridTemplateColumns: `repeat(${analytics.weeks.length}, minmax(11px, 1fr))` }}
            >
              {analytics.weeks.map((col, wIdx) => (
                <div className="heatmap-week-col" key={`w-${wIdx}`}>
                  {col.map((cell) => {
                    const lv = intensityLevel(cell.count, analytics.maxDayCount);
                    const clickable = Boolean(cell.rawDate && onSelectDate);
                    const titleText = cell.count > 0
                      ? `${cell.humanDate}: ${cell.count.toLocaleString()} ${cell.count === 1 ? "message" : "messages"}${cell.peakHour >= 0 ? ` · Peak ${formatHourShort(cell.peakHour)}` : ""}${clickable ? " (Click to jump)" : ""}`
                      : `${cell.humanDate}: No messages`;
                    return (
                      <button
                        key={cell.key}
                        type="button"
                        className={`hm-cell hm-lv-${lv}${cell.inFuture ? " is-future" : ""}${clickable ? " is-clickable" : ""}${inspectedCell && inspectedCell.key === cell.key ? " is-selected" : ""}`}
                        title={titleText}
                        aria-label={titleText}
                        onMouseEnter={() => setInspectedCell({ type: "day", ...cell })}
                        onFocus={() => setInspectedCell({ type: "day", ...cell })}
                        onClick={() => {
                          setInspectedCell({ type: "day", ...cell });
                          if (clickable) onSelectDate(cell.rawDate);
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="analytics-inspector-bar">
        {inspectedCell && inspectedCell.type === "day" ? (
          <>
            <strong>{inspectedCell.humanDate}</strong>
            <span>{inspectedCell.count.toLocaleString()} {inspectedCell.count === 1 ? "msg" : "msgs"}</span>
            {inspectedCell.mediaCount > 0 && <span>· {inspectedCell.mediaCount} media</span>}
            {inspectedCell.peakHour >= 0 && <span>· Peak {formatHourRange(inspectedCell.peakHour)}</span>}
            {inspectedCell.rawDate && onSelectDate && (
              <button
                type="button"
                className="analytics-jump-link"
                onClick={() => onSelectDate(inspectedCell.rawDate)}
              >
                Jump to date →
              </button>
            )}
          </>
        ) : (
          <span>Hover or tap any calendar cell to inspect daily volume and jump directly to that date.</span>
        )}
      </div>
    </div>
  );

  const renderWeekHourMatrix = () => (
    <div className="analytics-panel">
      <div className="analytics-panel-head">
        <div>
          <h4 className="analytics-panel-title">Day × Hour Activity Rhythm</h4>
          <span className="analytics-panel-sub">
            Weekly messaging cadence across all 24 hours · Busiest: {DAY_NAMES_FULL[analytics.busiestDowIdx]} ({analytics.busiestDowPct}%)
          </span>
        </div>
        <div className="heatmap-legend" aria-label="Matrix intensity scale">
          <span>Low</span>
          {[0, 1, 2, 3, 4].map((lv) => (
            <span key={lv} className={`hm-swatch hm-lv-${lv}`} aria-hidden="true" />
          ))}
          <span>Peak</span>
        </div>
      </div>

      <div className="matrix-scroll">
        <div className="matrix-grid-head">
          <span className="matrix-day-lbl" />
          {Array.from({ length: 24 }, (_, hr) => (
            <span className="matrix-hr-lbl" key={`mh-${hr}`}>
              {hr % 3 === 0 ? formatHourShort(hr) : ""}
            </span>
          ))}
        </div>
        {analytics.matrixFlat.map((row, dow) => (
          <div className="matrix-row" key={`mr-${dow}`}>
            <span className="matrix-day-lbl">{DAY_NAMES_SHORT[dow]}</span>
            {row.map((cell) => {
              const lv = intensityLevel(cell.count, analytics.maxMatrixCount);
              const tip = `${DAY_NAMES_FULL[dow]} · ${formatHourRange(cell.hour)}: ${cell.count.toLocaleString()} ${cell.count === 1 ? "message" : "messages"}${cell.topSender ? ` · Top: ${cell.topSender}` : ""}`;
              const cellKey = `mx-${dow}-${cell.hour}`;
              return (
                <button
                  key={cellKey}
                  type="button"
                  className={`mx-cell hm-lv-${lv}${inspectedCell && inspectedCell.key === cellKey ? " is-selected" : ""}`}
                  title={tip}
                  aria-label={tip}
                  onMouseEnter={() => setInspectedCell({ type: "matrix", key: cellKey, ...cell })}
                  onFocus={() => setInspectedCell({ type: "matrix", key: cellKey, ...cell })}
                  onClick={() => setInspectedCell({ type: "matrix", key: cellKey, ...cell })}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div className="analytics-inspector-bar">
        {inspectedCell && inspectedCell.type === "matrix" ? (
          <>
            <strong>{DAY_NAMES_FULL[inspectedCell.dow]} · {formatHourRange(inspectedCell.hour)}</strong>
            <span>{inspectedCell.count.toLocaleString()} {inspectedCell.count === 1 ? "msg" : "msgs"}</span>
            {inspectedCell.mediaCount > 0 && <span>· {inspectedCell.mediaCount} media</span>}
            {inspectedCell.topSender && <span>· Top: {inspectedCell.topSender}</span>}
          </>
        ) : (
          <span>Select any day/hour slot to view exact hourly traffic and top active participant.</span>
        )}
      </div>
    </div>
  );

  return (
    <div className={`analytics-dashboard${compact ? " is-compact" : ""}`}>
      <div className="analytics-top-bar">
        <div className="analytics-tabs" role="tablist" aria-label="Analytics view mode">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "overview"}
            className={`analytics-tab-btn${activeTab === "overview" ? " active" : ""}`}
            onClick={() => switchTab("overview")}
          >
            Overview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "hours"}
            className={`analytics-tab-btn${activeTab === "hours" ? " active" : ""}`}
            onClick={() => switchTab("hours")}
          >
            Peak Hours
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "heatmap"}
            className={`analytics-tab-btn${activeTab === "heatmap" ? " active" : ""}`}
            onClick={() => switchTab("heatmap")}
          >
            Daily Heatmap
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "matrix"}
            className={`analytics-tab-btn${activeTab === "matrix" ? " active" : ""}`}
            onClick={() => switchTab("matrix")}
          >
            Week × Hour
          </button>
        </div>

        <div className="analytics-controls-right">
          {participants && participants.length > 1 && (
            <select
              className="analytics-sender-select"
              aria-label="Filter analytics by participant"
              value={selectedSender}
              onChange={(e) => {
                setSelectedSender(e.target.value);
                setSelectedHour(null);
                setInspectedCell(null);
              }}
            >
              <option value="">All Participants ({participants.length})</option>
              {participants.slice(0, 40).map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name} ({Number(p.count).toLocaleString()})
                </option>
              ))}
            </select>
          )}
          {compact && onOpenFullStats && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenFullStats}>
              Full Stats
            </button>
          )}
          {compact && onClose && (
            <button
              type="button"
              className="icon-btn analytics-close-btn"
              onClick={onClose}
              aria-label="Hide analytics dashboard widget"
              title="Hide Analytics (A)"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>
      </div>

      <div className="analytics-metrics-strip">
        <div className="analytics-metric">
          <span className="analytics-metric-lbl">Peak Hour</span>
          <strong className="analytics-metric-val">
            {analytics.maxHourCount > 0 ? formatHourRange(analytics.peakHourObj.hour) : "—"}
          </strong>
          <span className="analytics-metric-sub">
            {analytics.maxHourCount > 0
              ? `${analytics.peakHourObj.count.toLocaleString()} msgs · ${analytics.peakHourObj.pct}%`
              : "No timestamps"}
          </span>
        </div>
        <div className="analytics-metric">
          <span className="analytics-metric-lbl">Busiest Weekday</span>
          <strong className="analytics-metric-val">
            {analytics.busiestDowCount > 0 ? DAY_NAMES_FULL[analytics.busiestDowIdx] : "—"}
          </strong>
          <span className="analytics-metric-sub">
            {analytics.busiestDowCount > 0
              ? `${analytics.busiestDowCount.toLocaleString()} msgs · ${analytics.busiestDowPct}%`
              : "No dated msgs"}
          </span>
        </div>
        <div className="analytics-metric">
          <span className="analytics-metric-lbl">Longest Streak</span>
          <strong className="analytics-metric-val">
            {analytics.longestStreak} {analytics.longestStreak === 1 ? "day" : "days"}
          </strong>
          <span className="analytics-metric-sub">
            {analytics.activeDays} active {analytics.activeDays === 1 ? "day" : "days"} total
          </span>
        </div>
        <div className="analytics-metric">
          <span className="analytics-metric-lbl">Daily Pace</span>
          <strong className="analytics-metric-val">{analytics.avgPerActiveDay} / day</strong>
          <span className="analytics-metric-sub">
            {analytics.total.toLocaleString()} {selectedSender ? "by sender" : "messages"}
          </span>
        </div>
      </div>

      {activeTab === "overview" && (
        <div className="analytics-dual-grid">
          {renderPeakHoursSection()}
          {renderDailyHeatmapSection()}
        </div>
      )}
      {activeTab === "hours" && renderPeakHoursSection()}
      {activeTab === "heatmap" && renderDailyHeatmapSection()}
      {activeTab === "matrix" && renderWeekHourMatrix()}
    </div>
  );
}

function CompareTooltip({ active, payload, nameA, nameB }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  const diff = Number(item.countA || 0) - Number(item.countB || 0);
  return (
    <div className="timeline-tooltip">
      <div className="timeline-tooltip-date">{item.date}</div>
      <div className="timeline-tooltip-row">
        <span style={{ color: "#00a884" }}>{nameA}</span>
        <strong>{Number(item.countA || 0).toLocaleString()}</strong>
      </div>
      <div className="timeline-tooltip-row">
        <span style={{ color: "#53bdeb" }}>{nameB}</span>
        <strong>{Number(item.countB || 0).toLocaleString()}</strong>
      </div>
      <div className="timeline-tooltip-row">
        <span>Delta (A − B)</span>
        <strong>{diff > 0 ? `+${diff}` : String(diff)}</strong>
      </div>
    </div>
  );
}

function CompareTimeline({ data, nameA, nameB }) {
  const [chartType, setChartType] = useState("bar");
  if (!data || data.length === 0) {
    return (
      <p className="stats-empty">
        No dated messages available to compare activity timelines.
      </p>
    );
  }

  const labelA = String(nameA || "Chat A").slice(0, 26);
  const labelB = String(nameB || "Chat B").slice(0, 26);

  return (
    <div className="timeline-widget">
      <div className="timeline-toolbar">
        <span className="stats-section-meta">
          {data.length} combined active {data.length === 1 ? "day" : "days"}
        </span>
        <div className="timeline-seg" role="group" aria-label="Comparison chart style">
          <button
            type="button"
            className={`timeline-seg-btn${chartType === "bar" ? " active" : ""}`}
            onClick={() => setChartType("bar")}
            aria-pressed={chartType === "bar"}
          >
            Bars
          </button>
          <button
            type="button"
            className={`timeline-seg-btn${chartType === "area" ? " active" : ""}`}
            onClick={() => setChartType("area")}
            aria-pressed={chartType === "area"}
          >
            Area
          </button>
        </div>
      </div>

      <div className="timeline-canvas">
        <ResponsiveContainer width="100%" height={220} minWidth={0}>
          {chartType === "bar" ? (
            <BarChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip content={<CompareTooltip nameA={labelA} nameB={labelB} />} cursor={{ fill: "var(--surface-hover)" }} />
              <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 4 }} />
              <Bar dataKey="countA" name={labelA} fill="#00a884" radius={[4, 4, 0, 0]} maxBarSize={26} />
              <Bar dataKey="countB" name={labelB} fill="#53bdeb" radius={[4, 4, 0, 0]} maxBarSize={26} />
            </BarChart>
          ) : (
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id="waCompareGradA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00a884" stopOpacity={0.34} />
                  <stop offset="95%" stopColor="#00a884" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="waCompareGradB" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#53bdeb" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#53bdeb" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={42}
              />
              <Tooltip content={<CompareTooltip nameA={labelA} nameB={labelB} />} />
              <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 4 }} />
              <Area type="monotone" dataKey="countA" name={labelA} stroke="#00a884" strokeWidth={2} fill="url(#waCompareGradA)" />
              <Area type="monotone" dataKey="countB" name={labelB} stroke="#53bdeb" strokeWidth={2} fill="url(#waCompareGradB)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

window.ChatTimelineChart = {
  mount(container, props) {
    if (!container) return;
    let root = roots.get(container);
    if (!root) {
      root = createRoot(container);
      roots.set(container, root);
    }
    root.render(
      <ActivityTimeline
        data={props.data || []}
        onSelectDate={props.onSelectDate}
      />
    );
  },
  unmount(container) {
    if (!container) return;
    const root = roots.get(container);
    if (root) {
      root.unmount();
      roots.delete(container);
    }
  },
  mountAnalytics(container, props) {
    if (!container) return;
    let root = roots.get(container);
    if (!root) {
      root = createRoot(container);
      roots.set(container, root);
    }
    root.render(
      <ActivityAnalyticsDashboard
        key={props.chatId || "active"}
        records={props.records || []}
        participants={props.participants || []}
        compact={Boolean(props.compact)}
        onSelectDate={props.onSelectDate}
        onOpenFullStats={props.onOpenFullStats}
        onClose={props.onClose}
      />
    );
  },
  unmountAnalytics(container) {
    if (!container) return;
    const root = roots.get(container);
    if (root) {
      root.unmount();
      roots.delete(container);
    }
  },
  mountCompare(container, props) {
    if (!container) return;
    let root = roots.get(container);
    if (!root) {
      root = createRoot(container);
      roots.set(container, root);
    }
    root.render(
      <CompareTimeline
        data={props.data || []}
        nameA={props.nameA}
        nameB={props.nameB}
      />
    );
  },
  unmountCompare(container) {
    if (!container) return;
    const root = roots.get(container);
    if (root) {
      root.unmount();
      roots.delete(container);
    }
  }
};

window.ChatReportExporter = {
  exportCsvReport,
  exportPdfReport,
  exportFullChatPdf,
  exportChatDocx,
  exportChatHtml,
  exportChatHtmlMediaZip,
  buildChatHtmlBlobParts,
  buildChatHtmlString,
  exportAllChatsZip,
  exportStarredPdf,
  formatStarredSummary,
  exportVoiceNotesZip,
  exportFilesAsZip
};
