"use client";

import React, { useState } from "react";
import Link from "next/link";

const TONE_TEXT = {
  success: "text-[var(--success)]",
  warning: "text-[var(--brand-text)]",
  danger: "text-[var(--destructive)]",
  muted: "text-[var(--muted-foreground)]",
};

/**
 * 4-column responsive KPI summary strip modeled on Platform Admin overview.
 */
export function KpiMetricGrid({ items = [], ariaLabel = "Key metrics" }) {
  return (
    <section
      aria-label={ariaLabel}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
    >
      {items.map((item, idx) => {
        const cardClass =
          "bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] px-4 py-3.5 block transition-colors hover:bg-[var(--shell-tint)]";
        const content = (
          <>
            <div className="text-[11px] font-medium text-[var(--muted-foreground)] truncate">
              {item.label}
            </div>
            <div className="text-xl font-semibold text-[var(--foreground)] tabular-nums mt-1">
              {item.value}
            </div>
            {item.meta && (
              <div
                className={`text-[11px] mt-1.5 truncate ${
                  TONE_TEXT[item.tone || "muted"]
                }`}
              >
                {item.meta}
              </div>
            )}
          </>
        );

        return item.href ? (
          <Link key={idx} href={item.href} className={cardClass}>
            {content}
          </Link>
        ) : (
          <div key={idx} className={cardClass}>
            {content}
          </div>
        );
      })}
    </section>
  );
}

/**
 * Interactive SVG Donut / Ring Chart with legend and hover tooltips.
 */
export function DonutStatusChart({
  title,
  subtitle,
  centerLabel = "Total",
  centerValue = "0",
  segments = [],
  periods,
  emptyLabel = "No status data available",
  footerLink,
}) {
  const [activePeriod, setActivePeriod] = useState(
    periods ? Object.keys(periods)[0] : null
  );
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const resolved = periods && activePeriod ? periods[activePeriod] : null;
  const displaySegments = resolved?.segments || segments;
  const displayCenterValue = resolved?.centerValue ?? centerValue;
  const displayCenterLabel = resolved?.centerLabel ?? centerLabel;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const total = displaySegments.reduce(
    (sum, s) => sum + Math.max(0, Number(s.value) || 0),
    0
  );
  let offset = 0;

  return (
    <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[var(--foreground)] truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
        {periods && (
          <div className="inline-flex rounded-full border border-[var(--shell-line)] bg-[var(--shell-sheet)] p-0.5 text-[10px] shrink-0">
            {Object.keys(periods).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setActivePeriod(p)}
                className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                  activePeriod === p
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] font-medium"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {total <= 0 ? (
        <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-center gap-4">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 90 90" className="w-full h-full -rotate-90">
              <circle
                cx="45"
                cy="45"
                r={radius}
                fill="none"
                stroke="var(--secondary)"
                strokeWidth="9"
              />
              {displaySegments.map((seg, idx) => {
                const val = Math.max(0, Number(seg.value) || 0);
                const frac = val / total;
                const dashLen = Math.max(0, frac * circumference - (val > 0 ? 2 : 0));
                const dashArray = `${dashLen} ${circumference}`;
                const dashOffset = -offset;
                offset += frac * circumference;
                const isHovered = hoveredIdx === idx;
                return (
                  <circle
                    key={idx}
                    cx="45"
                    cy="45"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isHovered ? "11" : "9"}
                    strokeLinecap="round"
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-150 cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <title>{`${seg.label}: ${seg.displayValue || val}`}</title>
                  </circle>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-[10px] text-[var(--muted-foreground)] leading-none">
                {hoveredIdx !== null
                  ? displaySegments[hoveredIdx]?.shortLabel || displayCenterLabel
                  : displayCenterLabel}
              </span>
              <span className="text-xs font-semibold text-[var(--foreground)] mt-1 tabular-nums">
                {hoveredIdx !== null
                  ? displaySegments[hoveredIdx]?.displayValue ?? displaySegments[hoveredIdx]?.value
                  : displayCenterValue}
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 space-y-2 text-xs">
            {displaySegments.map((seg, idx) => (
              <div
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`flex items-center justify-between gap-2 px-1.5 py-0.5 rounded-md transition-colors cursor-default ${
                  hoveredIdx === idx ? "bg-[var(--shell-tint)]" : ""
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0 text-[var(--muted-foreground)]">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="truncate">{seg.label}</span>
                </span>
                <span className="font-semibold text-[var(--foreground)] tabular-nums shrink-0">
                  {seg.displayValue ?? seg.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {footerLink && (
        <div className="pt-2 border-t border-[var(--shell-line)] flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
          <span>{footerLink.note}</span>
          <Link
            href={footerLink.href}
            className="text-[var(--foreground)] font-medium hover:underline"
          >
            {footerLink.label} →
          </Link>
        </div>
      )}
    </section>
  );
}

/**
 * Interactive SVG Vertical Bar Chart with Y-axis ticks, hover tooltip, and optional timeframe tabs.
 */
export function VerticalBarChart({
  title,
  subtitle,
  data = [],
  periods,
  barColor = "#14b8a6",
  emptyLabel = "No chart metrics available",
  valueFormatter = (v) => String(v),
}) {
  const [activePeriod, setActivePeriod] = useState(
    periods ? Object.keys(periods)[0] : null
  );
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const items = periods && activePeriod ? periods[activePeriod] : data;
  const maxVal = Math.max(...items.map((d) => Number(d.value) || 0), 1);

  return (
    <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[var(--foreground)] truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
        {periods && (
          <div className="inline-flex rounded-full border border-[var(--shell-line)] bg-[var(--shell-sheet)] p-0.5 text-[10px] shrink-0">
            {Object.keys(periods).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setActivePeriod(p)}
                className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                  activePeriod === p
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] font-medium"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-10 text-center text-xs text-[var(--muted-foreground)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="relative">
          {/* Tooltip bar */}
          <div className="h-5 mb-1 flex items-center justify-between text-[11px]">
            {hoveredIdx !== null && items[hoveredIdx] ? (
              <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[var(--shell-sheet)] border border-[var(--shell-line)] text-[var(--foreground)] font-medium tabular-nums">
                <span>{items[hoveredIdx].label}:</span>
                <span>{items[hoveredIdx].tooltip || valueFormatter(items[hoveredIdx].value)}</span>
              </span>
            ) : (
              <span className="text-[var(--muted-foreground)]">
                Hover bars for exact breakdown
              </span>
            )}
            <span className="text-[var(--muted-foreground)] tabular-nums">
              Peak: {valueFormatter(maxVal)}
            </span>
          </div>

          <div className="grid gap-1.5 sm:gap-2 items-end h-36 pt-3 border-b border-[var(--shell-line)]"
            style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
          >
            {items.map((d, idx) => {
              const val = Math.max(0, Number(d.value) || 0);
              const pct = Math.max(val > 0 ? 8 : 3, Math.round((val / maxVal) * 100));
              const isHov = hoveredIdx === idx;
              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="h-full flex flex-col items-center justify-end gap-1 cursor-pointer group"
                >
                  <span className="text-[10px] font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)] tabular-nums">
                    {valueFormatter(val)}
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-md transition-all duration-200"
                      style={{
                        height: `${pct}%`,
                        backgroundColor: d.color || barColor,
                        opacity: isHov ? 1 : 0.85,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div
            className="grid gap-1.5 sm:gap-2 pt-1.5"
            style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
          >
            {items.map((d, idx) => (
              <div
                key={idx}
                className="text-[9px] sm:text-[10px] text-center text-[var(--muted-foreground)] truncate"
                title={d.label}
              >
                {d.shortLabel || d.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Interactive SVG Area + Line Trend Chart with hover markers and period filter.
 */
export function TrendAreaLineChart({
  title,
  subtitle,
  series = [],
  periods,
  strokeColor = "#14b8a6",
  emptyLabel = "No trend history recorded yet",
  valueFormatter = (v) => String(v),
}) {
  const [activePeriod, setActivePeriod] = useState(
    periods ? Object.keys(periods)[0] : null
  );
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const pointsData = periods && activePeriod ? periods[activePeriod] : series;
  const width = 360;
  const height = 132;
  const padX = 14;
  const padTop = 14;
  const padBottom = 18;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(...pointsData.map((p) => Number(p.value) || 0), 1);
  const coords = pointsData.map((p, idx) => {
    const x =
      pointsData.length === 1
        ? width / 2
        : padX + (idx / (pointsData.length - 1)) * plotW;
    const y = padTop + plotH - ((Number(p.value) || 0) / maxVal) * plotH;
    return { x, y, ...p };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : "";

  return (
    <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[var(--foreground)] truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
        {periods && (
          <div className="inline-flex rounded-full border border-[var(--shell-line)] bg-[var(--shell-sheet)] p-0.5 text-[10px] shrink-0">
            {Object.keys(periods).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setActivePeriod(p)}
                className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                  activePeriod === p
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] font-medium"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {pointsData.length === 0 ? (
        <div className="py-10 text-center text-xs text-[var(--muted-foreground)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="h-5 flex items-center justify-between text-[11px]">
            {hoveredIdx !== null && coords[hoveredIdx] ? (
              <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[var(--shell-sheet)] border border-[var(--shell-line)] text-[var(--foreground)] font-medium tabular-nums">
                <span>{coords[hoveredIdx].label}:</span>
                <span>{coords[hoveredIdx].tooltip || valueFormatter(coords[hoveredIdx].value)}</span>
              </span>
            ) : (
              <span className="text-[var(--muted-foreground)]">
                Latest: {valueFormatter(coords[coords.length - 1]?.value || 0)}
              </span>
            )}
            <span className="text-[var(--muted-foreground)] tabular-nums">
              Max {valueFormatter(maxVal)}
            </span>
          </div>

          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
            {[0, 0.5, 1].map((t, idx) => {
              const y = padTop + plotH * (1 - t);
              return (
                <line
                  key={idx}
                  x1={padX}
                  x2={width - padX}
                  y1={y}
                  y2={y}
                  stroke="var(--shell-line)"
                  strokeDasharray={t === 0 ? undefined : "3 3"}
                  strokeWidth="1"
                />
              );
            })}

            {areaPath && (
              <path d={areaPath} fill={strokeColor} fillOpacity="0.12" />
            )}

            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {coords.map((c, idx) => {
              const isHov = hoveredIdx === idx;
              return (
                <g
                  key={idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <circle cx={c.x} cy={c.y} r="10" fill="transparent" />
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isHov ? "4.5" : "3"}
                    fill="var(--shell-sheet)"
                    stroke={strokeColor}
                    strokeWidth="2"
                  />
                  <text
                    x={c.x}
                    y={height - 2}
                    textAnchor="middle"
                    fill="var(--muted-foreground)"
                    fontSize="9.5"
                  >
                    {c.shortLabel || c.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}

/**
 * Clean Horizontal Comparison Bar Chart for pipeline stages or category shares.
 */
export function HorizontalBarChart({
  title,
  subtitle,
  rows = [],
  emptyLabel = "No category metrics available",
  footerLink,
}) {
  const maxVal = Math.max(...rows.map((r) => Number(r.value) || 0), 1);

  return (
    <section className="bg-[var(--shell-panel)] border border-[var(--shell-line)] rounded-[var(--radius-inset)] p-4 sm:p-5 flex flex-col justify-between gap-4">
      <div>
        <h2 className="text-sm font-semibold text-[var(--foreground)] truncate">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5 truncate">
            {subtitle}
          </p>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="py-8 text-center text-xs text-[var(--muted-foreground)]">
          {emptyLabel}
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((row, idx) => {
            const pct =
              row.percent !== undefined
                ? Math.min(100, Math.max(0, Number(row.percent)))
                : Math.round(((Number(row.value) || 0) / maxVal) * 100);
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-[var(--foreground)] font-medium truncate">
                    {row.label}
                  </span>
                  <span className="text-[var(--muted-foreground)] tabular-nums shrink-0">
                    {row.displayValue ?? row.value}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: row.color || "var(--success)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {footerLink && (
        <div className="pt-2 border-t border-[var(--shell-line)] flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
          <span>{footerLink.note}</span>
          <Link
            href={footerLink.href}
            className="text-[var(--foreground)] font-medium hover:underline"
          >
            {footerLink.label} →
          </Link>
        </div>
      )}
    </section>
  );
}
