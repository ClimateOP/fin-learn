'use client';
import { useMemo, useState } from 'react';
import { formatCompactCurrency, formatCurrency } from '@/lib/simulators';

export interface ChartSeriesPoint {
  xLabel: string;
  primary: number;
  secondary?: number;
}

export function GrowthAreaChart({
  data,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#0ea5e9',
  secondaryColor = '#22c55e',
  height = 220,
}: {
  data: ChartSeriesPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const sampled = useMemo(() => {
    if (data.length <= 40) return data;
    const step = Math.ceil(data.length / 40);
    return data.filter((_, i) => i % step === 0 || i === data.length - 1);
  }, [data]);

  if (sampled.length < 2) return null;

  const width = 620;
  const padL = 58;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = Math.max(
    1,
    ...sampled.flatMap((d) => [d.primary, d.secondary ?? 0]),
  );

  const toX = (idx: number) =>
    padL + (idx / Math.max(1, sampled.length - 1)) * plotW;
  const toY = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const primaryLine = sampled
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(d.primary).toFixed(1)}`)
    .join(' ');

  const primaryArea = `${primaryLine} L ${toX(sampled.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${toX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const hasSecondary = secondaryLabel && sampled.some((d) => d.secondary !== undefined);
  const secondaryLine = hasSecondary
    ? sampled
        .map(
          (d, i) =>
            `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(d.secondary ?? 0).toFixed(1)}`,
        )
        .join(' ')
    : '';

  const activeIndex = hoverIdx !== null ? Math.min(hoverIdx, sampled.length - 1) : null;
  const activePoint = activeIndex !== null ? sampled[activeIndex] : null;

  const yTicks = [0, 0.5, 1].map((ratio) => ({
    y: padT + plotH * (1 - ratio),
    val: maxVal * ratio,
  }));

  return (
    <div className="sim-chart-wrap">
      <div className="sim-chart-legend">
        <span>
          <i className="sim-dot" style={{ background: primaryColor }} />
          {primaryLabel}
        </span>
        {hasSecondary && (
          <span>
            <i className="sim-dot" style={{ background: secondaryColor }} />
            {secondaryLabel}
          </span>
        )}
        {activePoint && (
          <span className="sim-chart-readout">
            <strong>{activePoint.xLabel}:</strong> {formatCurrency(activePoint.primary)}
            {hasSecondary && activePoint.secondary !== undefined
              ? ` · ${secondaryLabel}: ${formatCurrency(activePoint.secondary)}`
              : ''}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="sim-chart-svg"
        role="img"
        aria-label={`${primaryLabel} chart`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="finlearnPrimaryGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.35" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((t, i) => (
          <g key={i}>
            <line
              x1={padL}
              y1={t.y}
              x2={width - padR}
              y2={t.y}
              stroke="rgba(125, 211, 252, 0.12)"
              strokeDasharray="4 4"
            />
            <text
              x={padL - 8}
              y={t.y + 4}
              textAnchor="end"
              fill="#6b8caf"
              fontSize="11"
            >
              {formatCompactCurrency(t.val)}
            </text>
          </g>
        ))}

        <path d={primaryArea} fill="url(#finlearnPrimaryGrad)" />
        <path
          d={primaryLine}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {hasSecondary && (
          <path
            d={secondaryLine}
            fill="none"
            stroke={secondaryColor}
            strokeWidth="2.4"
            strokeDasharray="6 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* X axis start / mid / end labels */}
        {[0, Math.floor((sampled.length - 1) / 2), sampled.length - 1].map((idx) => (
          <text
            key={idx}
            x={toX(idx)}
            y={height - 8}
            textAnchor={idx === 0 ? 'start' : idx === sampled.length - 1 ? 'end' : 'middle'}
            fill="#6b8caf"
            fontSize="11"
          >
            {sampled[idx].xLabel}
          </text>
        ))}

        {/* Interactive hover vertical guide + points */}
        {activeIndex !== null && activePoint && (
          <g>
            <line
              x1={toX(activeIndex)}
              y1={padT}
              x2={toX(activeIndex)}
              y2={padT + plotH}
              stroke="rgba(230, 243, 255, 0.25)"
            />
            <circle
              cx={toX(activeIndex)}
              cy={toY(activePoint.primary)}
              r="5"
              fill={primaryColor}
              stroke="#fff"
              strokeWidth="2"
            />
            {hasSecondary && activePoint.secondary !== undefined && (
              <circle
                cx={toX(activeIndex)}
                cy={toY(activePoint.secondary)}
                r="4.5"
                fill={secondaryColor}
                stroke="#fff"
                strokeWidth="1.5"
              />
            )}
          </g>
        )}

        {sampled.map((_, i) => {
          const sliceW = plotW / sampled.length;
          return (
            <rect
              key={i}
              x={toX(i) - sliceW / 2}
              y={padT}
              width={Math.max(8, sliceW)}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
              onClick={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>
    </div>
  );
}
