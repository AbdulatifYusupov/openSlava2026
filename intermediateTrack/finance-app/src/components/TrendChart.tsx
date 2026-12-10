import type { NormalizedQuote, TimeRange } from '../types/finance';
import { formatShortDate, normalizeSeriesToPercent } from '../utils/formatters';

interface TrendChartProps {
  quotes: NormalizedQuote[];
  range: TimeRange;
  title: string;
  mode?: 'percent' | 'absolute';
}

const SVG_WIDTH = 720;
const SVG_HEIGHT = 260;
const PADDING = { top: 20, right: 20, bottom: 32, left: 52 };

export function TrendChart({
  quotes,
  range,
  title,
  mode = 'percent',
}: TrendChartProps) {
  const seriesList = quotes
    .filter((q) => q.points.length > 0)
    .map((q) => {
      const values =
        mode === 'percent'
          ? normalizeSeriesToPercent(q.points)
          : q.points.map((p) => ({
              timestamp: p.timestamp,
              date: p.date,
              value: p.close,
            }));

      return {
        symbol: q.symbol,
        name: q.name,
        color: q.color,
        values,
      };
    });

  const allValues = seriesList.flatMap((s) => s.values.map((v) => v.value));
  const minVal = allValues.length > 0 ? Math.min(...allValues) : 0;
  const maxVal = allValues.length > 0 ? Math.max(...allValues) : 1;
  const valSpan = maxVal - minVal || 1;

  const plotWidth = SVG_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = SVG_HEIGHT - PADDING.top - PADDING.bottom;

  const getY = (val: number) =>
    PADDING.top + plotHeight - ((val - minVal) / valSpan) * plotHeight;

  const firstSeries = seriesList[0]?.values ?? [];
  const startLabel = firstSeries[0]
    ? formatShortDate(firstSeries[0].date, range === '1d')
    : '';
  const endLabel = firstSeries[firstSeries.length - 1]
    ? formatShortDate(firstSeries[firstSeries.length - 1].date, range === '1d')
    : '';

  return (
    <section className="chart-card" aria-label={title}>
      <div className="chart-header">
        <h3>{title}</h3>
        <span className="chart-mode-label">
          {mode === 'percent' ? 'Normalized % Change' : 'Price Level'}
        </span>
      </div>

      {seriesList.length === 0 ? (
        <p className="chart-empty">No chart points available for this period.</p>
      ) : (
        <>
          <div className="chart-legend">
            {seriesList.map((s) => (
              <span key={s.symbol} className="legend-item">
                <span
                  className="legend-dot"
                  style={{ backgroundColor: s.color }}
                />
                {s.name} ({s.symbol})
              </span>
            ))}
          </div>

          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="trend-svg"
            role="img"
            aria-label={`${title} line chart`}
          >
            {/* Horizontal grid lines */}
            {[0, 0.5, 1].map((ratio) => {
              const y = PADDING.top + plotHeight * ratio;
              const labelVal = maxVal - valSpan * ratio;
              return (
                <g key={ratio}>
                  <line
                    x1={PADDING.left}
                    y1={y}
                    x2={SVG_WIDTH - PADDING.right}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={PADDING.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#64748b"
                  >
                    {mode === 'percent'
                      ? `${labelVal.toFixed(1)}%`
                      : labelVal.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Series lines */}
            {seriesList.map((series) => {
              const count = series.values.length;
              const pathData = series.values
                .map((pt, idx) => {
                  const x =
                    PADDING.left +
                    (count > 1 ? (idx / (count - 1)) * plotWidth : plotWidth / 2);
                  const y = getY(pt.value);
                  return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                })
                .join(' ');

              return (
                <path
                  key={series.symbol}
                  d={pathData}
                  fill="none"
                  stroke={series.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}

            {/* X-axis start and end labels */}
            {startLabel && (
              <text
                x={PADDING.left}
                y={SVG_HEIGHT - 8}
                fontSize="11"
                fill="#64748b"
              >
                {startLabel}
              </text>
            )}
            {endLabel && (
              <text
                x={SVG_WIDTH - PADDING.right}
                y={SVG_HEIGHT - 8}
                textAnchor="end"
                fontSize="11"
                fill="#64748b"
              >
                {endLabel}
              </text>
            )}
          </svg>
        </>
      )}
    </section>
  );
}
