import { type CSSProperties, useMemo, useState } from 'react';

export interface Series {
  name: string;
  color: string;
  points: { x: number; y: number }[];
  dashed?: boolean;
}

export function LineChart({
  series,
  xLabel,
  yLabel,
  height = 340,
  yZero = false,
  xFormat = (v) => String(Math.round(v)),
  yFormat = (v) => v.toFixed(2),
}: {
  series: Series[];
  xLabel: string;
  yLabel: string;
  height?: number;
  yZero?: boolean;
  xFormat?: (value: number) => string;
  yFormat?: (value: number) => string;
}) {
  const [hoverX, setHoverX] = useState<number | null>(null);
  const width = 920;
  const padding = { left: 86, right: 28, top: 26, bottom: 60 };
  const allPoints = useMemo(() => series.flatMap((item) => item.points), [series]);

  const bounds = useMemo(() => {
    const xs = allPoints.map((point) => point.x);
    const ys = allPoints.map((point) => point.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = yZero ? 0 : Math.min(...ys);
    const maxY = Math.max(...ys);
    const padY = (maxY - minY || 1) * 0.08;
    return {
      minX,
      maxX,
      minY: yZero ? 0 : minY - padY,
      maxY: maxY + padY,
    };
  }, [allPoints, yZero]);

  const sx = (x: number) =>
    padding.left + ((x - bounds.minX) / (bounds.maxX - bounds.minX || 1)) * (width - padding.left - padding.right);
  const sy = (y: number) =>
    padding.top + (1 - (y - bounds.minY) / (bounds.maxY - bounds.minY || 1)) * (height - padding.top - padding.bottom);

  const yTicks = Array.from({ length: 5 }, (_, index) => bounds.minY + ((bounds.maxY - bounds.minY) * index) / 4);
  const xTicks = Array.from({ length: 6 }, (_, index) => bounds.minX + ((bounds.maxX - bounds.minX) * index) / 5);

  const nearest = useMemo(() => {
    if (hoverX === null) return null;
    return series.map((item) => {
      const point = item.points.reduce((best, candidate) =>
        Math.abs(candidate.x - hoverX) < Math.abs(best.x - hoverX) ? candidate : best,
      );
      return { name: item.name, color: item.color, point };
    });
  }, [hoverX, series]);

  const tooltipLeft = nearest ? Math.min(82, Math.max(18, (sx(nearest[0].point.x) / width) * 100)) : 50;

  return (
    <div className="chart-wrap" onMouseLeave={() => setHoverX(null)}>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${yLabel} versus ${xLabel}`}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const ratio = ((event.clientX - rect.left) / rect.width) * width;
          const value =
            bounds.minX +
            ((ratio - padding.left) / (width - padding.left - padding.right)) * (bounds.maxX - bounds.minX);
          setHoverX(Math.max(bounds.minX, Math.min(bounds.maxX, value)));
        }}
      >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={sy(tick)}
              y2={sy(tick)}
              stroke="var(--chart-grid)"
              strokeDasharray="4 5"
            />
            <text
              x={padding.left - 12}
              y={sy(tick) + 5}
              textAnchor="end"
              fill="var(--chart-tick)"
              fontSize="13"
              fontFamily="var(--font-mono)"
            >
              {yFormat(tick)}
            </text>
          </g>
        ))}

        {xTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={sx(tick)}
              x2={sx(tick)}
              y1={padding.top}
              y2={height - padding.bottom}
              stroke="var(--chart-grid)"
            />
            <text
              x={sx(tick)}
              y={height - padding.bottom + 24}
              textAnchor="middle"
              fill="var(--chart-tick)"
              fontSize="13"
              fontFamily="var(--font-mono)"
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
          stroke="var(--chart-axis)"
        />
        <line
          x1={padding.left}
          x2={padding.left}
          y1={padding.top}
          y2={height - padding.bottom}
          stroke="var(--chart-axis)"
        />

        {series.map((item) => (
          <path
            key={item.name}
            d={item.points.map((point, index) => `${index === 0 ? 'M' : 'L'}${sx(point.x)},${sy(point.y)}`).join(' ')}
            fill="none"
            stroke={item.color}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
            strokeDasharray={item.dashed ? '6 6' : undefined}
          />
        ))}

        {nearest && (
          <g>
            <line
              x1={sx(nearest[0].point.x)}
              x2={sx(nearest[0].point.x)}
              y1={padding.top}
              y2={height - padding.bottom}
              stroke="var(--chart-axis)"
              strokeWidth="1.5"
            />
            {nearest.map((item) => (
              <circle
                key={item.name}
                cx={sx(item.point.x)}
                cy={sy(item.point.y)}
                r="5.5"
                fill={item.color}
                stroke="var(--surface)"
                strokeWidth="2.5"
              />
            ))}
          </g>
        )}

        <text
          x={(padding.left + width - padding.right) / 2}
          y={height - 10}
          textAnchor="middle"
          fill="var(--chart-label)"
          fontSize="14"
          fontWeight="600"
        >
          {xLabel}
        </text>
        <text
          x="20"
          y={(padding.top + height - padding.bottom) / 2}
          textAnchor="middle"
          transform={`rotate(-90 20 ${(padding.top + height - padding.bottom) / 2})`}
          fill="var(--chart-label)"
          fontSize="14"
          fontWeight="600"
        >
          {yLabel}
        </text>
      </svg>

      {nearest && hoverX !== null && (
        <div className="chart-tooltip" style={{ left: `${tooltipLeft}%`, top: '18%' }}>
          <strong>
            {xLabel}: {xFormat(nearest[0].point.x)}
          </strong>
          {nearest.map((item) => (
            <div key={item.name} style={{ color: item.color, fontWeight: 600 }}>
              {item.name}: {yFormat(item.point.y)}
            </div>
          ))}
        </div>
      )}

      <div className="chart-legend">
        {series.map((item) => (
          <span className="legend-item" key={item.name}>
            <i className="legend-swatch" style={{ backgroundColor: item.color } as CSSProperties} />
            <span>{item.name}</span>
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
  height = 360,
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
  const width = 920;
  const padding = { left: 84, right: 24, top: 34, bottom: 86 };
  const maxValue = yMax ?? (Math.max(...data.flatMap((item) => [item.value + (item.error ?? 0)])) * 1.15 || 1);
  const sy = (value: number) =>
    padding.top + (1 - (value - yMin) / (maxValue - yMin || 1)) * (height - padding.top - padding.bottom);
  const band = (width - padding.left - padding.right) / data.length;
  const barWidth = Math.min(72, band * 0.56);
  const yTicks = Array.from({ length: 5 }, (_, index) => yMin + ((maxValue - yMin) * index) / 4);

  return (
    <div className="chart-wrap" onMouseLeave={() => setHover(null)}>
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={yLabel}>
        {yTicks.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={sy(tick)}
              y2={sy(tick)}
              stroke="var(--chart-grid)"
              strokeDasharray="4 5"
            />
            <text
              x={padding.left - 12}
              y={sy(tick) + 5}
              textAnchor="end"
              fill="var(--chart-tick)"
              fontSize="13"
              fontFamily="var(--font-mono)"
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
          stroke="var(--chart-axis)"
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
                height={Math.max(2, height - padding.bottom - top)}
                rx="7"
                fill={item.color}
                opacity={hover === null || hover === index ? 0.92 : 0.45}
              />
              {item.error !== undefined && item.error > 0 && (
                <g stroke="var(--chart-label)" strokeWidth="1.8">
                  <line x1={x} x2={x} y1={sy(item.value - item.error)} y2={sy(item.value + item.error)} />
                  <line x1={x - 7} x2={x + 7} y1={sy(item.value - item.error)} y2={sy(item.value - item.error)} />
                  <line x1={x - 7} x2={x + 7} y1={sy(item.value + item.error)} y2={sy(item.value + item.error)} />
                </g>
              )}
              <text
                x={x}
                y={top - 10}
                textAnchor="middle"
                fill="var(--chart-label)"
                fontSize="13"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {yFormat(item.value)}
              </text>
              <text
                x={x}
                y={height - padding.bottom + 24}
                textAnchor="middle"
                fill="var(--chart-label)"
                fontSize="13"
                fontWeight="600"
              >
                {item.label}
              </text>
              {item.sublabel && (
                <text
                  x={x}
                  y={height - padding.bottom + 44}
                  textAnchor="middle"
                  fill="var(--chart-tick)"
                  fontSize="12"
                  fontFamily="var(--font-mono)"
                >
                  {item.sublabel}
                </text>
              )}
            </g>
          );
        })}

        <text
          x="20"
          y={(padding.top + height - padding.bottom) / 2}
          textAnchor="middle"
          transform={`rotate(-90 20 ${(padding.top + height - padding.bottom) / 2})`}
          fill="var(--chart-label)"
          fontSize="14"
          fontWeight="600"
        >
          {yLabel}
        </text>
      </svg>

      {hover !== null && (
        <div
          className="chart-tooltip"
          style={{
            left: `${Math.min(84, Math.max(16, ((padding.left + band * hover + band / 2) / width) * 100))}%`,
            top: '16%',
          }}
        >
          <strong>{data[hover].label}</strong>
          <div>
            {yFormat(data[hover].value)}
            {data[hover].error !== undefined ? ` ± ${yFormat(data[hover].error)}` : ''}
          </div>
        </div>
      )}
    </div>
  );
}
