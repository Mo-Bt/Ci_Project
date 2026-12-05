import { useMemo, useState } from "react";
import { formatNumber } from "../utils/science";

export interface LineSeries {
  name: string;
  color: string;
  points: { x: number; y: number }[];
  dashed?: boolean;
}

export function LineChart({
  series,
  xLabel,
  yLabel,
  height = 320,
  yZero = false,
  yFormat = (v) => formatNumber(v, 1),
  xFormat = (v) => formatNumber(v, 0),
  xTicks = 6,
}: {
  series: LineSeries[];
  xLabel: string;
  yLabel: string;
  height?: number;
  yZero?: boolean;
  yFormat?: (value: number) => string;
  xFormat?: (value: number) => string;
  xTicks?: number;
}) {
  const [hoverX, setHoverX] = useState<number | null>(null);
  const width = 860;
  const padding = { left: 66, right: 22, top: 22, bottom: 48 };
  const all = series.flatMap((item) => item.points);
  const xMin = Math.min(...all.map((point) => point.x));
  const xMax = Math.max(...all.map((point) => point.x));
  const yValues = all.map((point) => point.y);
  const rawMin = Math.min(...yValues);
  const rawMax = Math.max(...yValues);
  const yMin = yZero
    ? 0
    : rawMin - (rawMax - rawMin || Math.abs(rawMax) || 1) * 0.08;
  const yMax = rawMax + (rawMax - rawMin || Math.abs(rawMax) || 1) * 0.08;
  const sx = (x: number) =>
    padding.left +
    ((x - xMin) / (xMax - xMin || 1)) * (width - padding.left - padding.right);
  const sy = (y: number) =>
    padding.top +
    (1 - (y - yMin) / (yMax - yMin || 1)) *
      (height - padding.top - padding.bottom);
  const xTickValues = Array.from(
    { length: xTicks },
    (_, index) => xMin + ((xMax - xMin) * index) / (xTicks - 1),
  );
  const yTickValues = Array.from(
    { length: 5 },
    (_, index) => yMin + ((yMax - yMin) * index) / 4,
  );
  const nearest = useMemo(() => {
    if (hoverX === null) return null;
    const target =
      xMin +
      ((hoverX - padding.left) / (width - padding.left - padding.right)) *
        (xMax - xMin);
    return series.map((item) => ({
      ...item,
      point: item.points.reduce(
        (best, point) =>
          Math.abs(point.x - target) < Math.abs(best.x - target) ? point : best,
        item.points[0],
      ),
    }));
  }, [hoverX, series, xMin, xMax, padding.left, padding.right, width]);
  const tooltipLeft =
    hoverX === null ? 0 : Math.min(86, Math.max(14, (hoverX / width) * 100));
  return (
    <div className="chart-wrap" onMouseLeave={() => setHoverX(null)}>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${yLabel} versus ${xLabel}`}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * width;
          setHoverX(Math.max(padding.left, Math.min(width - padding.right, x)));
        }}
      >
        {yTickValues.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={sy(tick)}
              y2={sy(tick)}
              stroke="rgba(148,163,184,.12)"
              strokeDasharray="3 5"
            />
            <text
              x={padding.left - 10}
              y={sy(tick) + 4}
              textAnchor="end"
              fill="#64748b"
              fontSize="12"
              fontFamily="var(--mono)"
            >
              {yFormat(tick)}
            </text>
          </g>
        ))}
        {xTickValues.map((tick) => (
          <g key={tick}>
            <line
              x1={sx(tick)}
              x2={sx(tick)}
              y1={padding.top}
              y2={height - padding.bottom}
              stroke="rgba(148,163,184,.06)"
            />
            <text
              x={sx(tick)}
              y={height - padding.bottom + 20}
              textAnchor="middle"
              fill="#64748b"
              fontSize="12"
              fontFamily="var(--mono)"
            >
              {xFormat(tick)}
            </text>
          </g>
        ))}
        <line
          x1={padding.left}
          x2={width - padding.right}
          y1={height - padding.bottom}
          y2={height - padding.bottom}
          stroke="rgba(148,163,184,.28)"
        />
        <line
          x1={padding.left}
          x2={padding.left}
          y1={padding.top}
          y2={height - padding.bottom}
          stroke="rgba(148,163,184,.28)"
        />
        {series.map((item) => (
          <path
            key={item.name}
            d={item.points
              .map(
                (point, index) =>
                  `${index === 0 ? "M" : "L"}${sx(point.x)},${sy(point.y)}`,
              )
              .join(" ")}
            fill="none"
            stroke={item.color}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeDasharray={item.dashed ? "5 5" : undefined}
          />
        ))}
        {nearest && (
          <g>
            <line
              x1={sx(nearest[0].point.x)}
              x2={sx(nearest[0].point.x)}
              y1={padding.top}
              y2={height - padding.bottom}
              stroke="rgba(255,255,255,.28)"
            />
            {nearest.map((item) => (
              <circle
                key={item.name}
                cx={sx(item.point.x)}
                cy={sy(item.point.y)}
                r="4"
                fill={item.color}
                stroke="#080a0f"
                strokeWidth="2"
              />
            ))}
          </g>
        )}
        <text
          x={width / 2}
          y={height - 6}
          textAnchor="middle"
          fill="#93a1b5"
          fontSize="11"
        >
          {xLabel}
        </text>
        <text
          x="16"
          y={height / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${height / 2})`}
          fill="#93a1b5"
          fontSize="11"
        >
          {yLabel}
        </text>
      </svg>
      {nearest && hoverX !== null && (
        <div
          className="chart-tooltip"
          style={{ left: `${tooltipLeft}%`, top: "22%" }}
        >
          <strong>
            {xLabel}: {xFormat(nearest[0].point.x)}
          </strong>
          {nearest.map((item) => (
            <div key={item.name} style={{ color: item.color }}>
              {item.name}: {yFormat(item.point.y)}
            </div>
          ))}
        </div>
      )}
      <div className="chart-legend">
        {series.map((item) => (
          <span className="legend-item" key={item.name}>
            <i
              className="legend-swatch"
              style={{ "--c": item.color } as React.CSSProperties}
            />
            {item.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export interface BarDatum {
  label: string;
  value: number;
  error?: number;
  color: string;
  sublabel?: string;
}

export function BarChart({
  data,
  yLabel,
  height = 340,
  yMin = 0,
  yMax,
  yFormat = (v) => v.toFixed(2),
}: {
  data: BarDatum[];
  yLabel: string;
  height?: number;
  yMin?: number;
  yMax?: number;
  yFormat?: (value: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const width = 860;
  const padding = { left: 62, right: 20, top: 28, bottom: 74 };
  const maxValue =
    yMax ??
    (Math.max(...data.flatMap((item) => [item.value + (item.error ?? 0)])) *
      1.16 ||
      1);
  const sy = (value: number) =>
    padding.top +
    (1 - (value - yMin) / (maxValue - yMin || 1)) *
      (height - padding.top - padding.bottom);
  const band = (width - padding.left - padding.right) / data.length;
  const barWidth = Math.min(66, band * 0.56);
  const yTicks = Array.from(
    { length: 5 },
    (_, index) => yMin + ((maxValue - yMin) * index) / 4,
  );
  return (
    <div className="chart-wrap" onMouseLeave={() => setHover(null)}>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={yLabel}
      >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={sy(tick)}
              y2={sy(tick)}
              stroke="rgba(148,163,184,.12)"
              strokeDasharray="3 5"
            />
            <text
              x={padding.left - 10}
              y={sy(tick) + 4}
              textAnchor="end"
              fill="#64748b"
              fontSize="12"
              fontFamily="var(--mono)"
            >
              {yFormat(tick)}
            </text>
          </g>
        ))}
        <line
          x1={padding.left}
          x2={width - padding.right}
          y1={height - padding.bottom}
          y2={height - padding.bottom}
          stroke="rgba(148,163,184,.28)"
        />
        {data.map((item, index) => {
          const x = padding.left + band * index + band / 2;
          const top = sy(item.value);
          return (
            <g
              key={`${item.label}-${index}`}
              onMouseEnter={() => setHover(index)}
              onFocus={() => setHover(index)}
              tabIndex={0}
              aria-label={`${item.label}: ${yFormat(item.value)}`}
            >
              <rect
                x={x - band / 2}
                y={padding.top}
                width={band}
                height={height - padding.top - padding.bottom}
                fill="transparent"
              />
              <rect
                x={x - barWidth / 2}
                y={top}
                width={barWidth}
                height={Math.max(1, height - padding.bottom - top)}
                rx="5"
                fill={item.color}
                opacity={hover === null || hover === index ? 0.88 : 0.42}
              />
              {item.error !== undefined && item.error > 0 && (
                <g stroke={item.color} strokeWidth="1.4">
                  <line
                    x1={x}
                    x2={x}
                    y1={sy(item.value - item.error)}
                    y2={sy(item.value + item.error)}
                  />
                  <line
                    x1={x - 6}
                    x2={x + 6}
                    y1={sy(item.value - item.error)}
                    y2={sy(item.value - item.error)}
                  />
                  <line
                    x1={x - 6}
                    x2={x + 6}
                    y1={sy(item.value + item.error)}
                    y2={sy(item.value + item.error)}
                  />
                </g>
              )}
              <text
                x={x}
                y={height - padding.bottom + 20}
                textAnchor="middle"
                fill="#93a1b5"
                fontSize="12"
              >
                {item.label.length > 14
                  ? `${item.label.slice(0, 12)}…`
                  : item.label}
              </text>
              {item.sublabel && (
                <text
                  x={x}
                  y={height - padding.bottom + 35}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="9"
                  fontFamily="var(--mono)"
                >
                  {item.sublabel}
                </text>
              )}
            </g>
          );
        })}
        <text
          x="16"
          y={height / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${height / 2})`}
          fill="#93a1b5"
          fontSize="11"
        >
          {yLabel}
        </text>
      </svg>
      {hover !== null && (
        <div
          className="chart-tooltip"
          style={{
            left: `${Math.min(86, Math.max(14, ((padding.left + band * hover + band / 2) / width) * 100))}%`,
            top: "20%",
          }}
        >
          <strong>{data[hover].label}</strong>
          <div>
            {yFormat(data[hover].value)}
            {data[hover].error !== undefined
              ? ` ± ${yFormat(data[hover].error)}`
              : ""}
          </div>
        </div>
      )}
    </div>
  );
}
