import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import {
  exportCsvReport,
  exportPdfReport,
  exportAllChatsZip,
  exportStarredPdf,
  formatStarredSummary,
  exportVoiceNotesZip
} from "./report-export.js";

const roots = new WeakMap();
let preferredChartType = "area";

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
  exportAllChatsZip,
  exportStarredPdf,
  formatStarredSummary,
  exportVoiceNotesZip
};
