import {useMemo, useState} from 'react';
import {LangCode, PersonalityDimension} from '../../config/birthday.config';
import {computeRadarPolygonPoints} from '../../utils/birthdayEngine';

interface RadarChartProps {
  lang: LangCode;
  dimensions: PersonalityDimension[];
  activeKey: PersonalityDimension['key'];
  onSelectDimension: (key: PersonalityDimension['key']) => void;
  timeframe: '6m' | '12m';
}

export function RadarChart({
  lang,
  dimensions,
  activeKey,
  onSelectDimension,
  timeframe,
}: RadarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const cx = 225;
  const cy = 160;
  const maxR = 108;
  const rings = [20, 40, 60, 80, 100];

  const adjustedCurrent = useMemo(
    () =>
      dimensions.map((d) =>
        timeframe === '12m' ? Math.max(15, Math.min(100, d.score - 4)) : d.score,
      ),
    [dimensions, timeframe],
  );

  const previousScores = useMemo(
    () => dimensions.map((d) => d.previousScore),
    [dimensions],
  );

  const currentPts = useMemo(
    () => computeRadarPolygonPoints(adjustedCurrent, cx, cy, maxR),
    [adjustedCurrent],
  );

  const prevPts = useMemo(
    () => computeRadarPolygonPoints(previousScores, cx, cy, maxR),
    [previousScores],
  );

  const activeDimIndex = dimensions.findIndex((d) => d.key === activeKey);
  const inspectedIndex = hoveredIndex !== null ? hoveredIndex : activeDimIndex >= 0 ? activeDimIndex : 0;
  const inspectedDim = dimensions[inspectedIndex];
  const inspectedScore = adjustedCurrent[inspectedIndex] ?? inspectedDim?.score ?? 0;

  return (
    <div className="relative flex flex-col items-center justify-center">
      {inspectedDim && (
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2 text-xs">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{backgroundColor: inspectedDim.accentColor}}
          />
          <div>
            <div className="flex items-center gap-2 font-medium text-[var(--theme-text)]">
              <span>{inspectedDim.label[lang]}:</span>
              <span className="font-mono font-semibold tabular-nums text-[var(--theme-primary)]">
                {inspectedScore}%
              </span>
              <span className="text-[11px] text-[var(--theme-secondary)]">
                · {timeframe === '6m' ? (lang === 'bn' ? 'গত ৬ মাস' : 'Last 6 mo') : lang === 'bn' ? 'পুরো বছর' : 'Full Year'}
              </span>
            </div>
            <p className="text-[11px] text-[var(--theme-secondary)]">
              {inspectedDim.deltaLabel[lang]}
            </p>
          </div>
        </div>
      )}

      <svg
        viewBox="0 0 450 325"
        className="w-full max-w-[450px] overflow-visible select-none"
        role="img"
        aria-label="Personality Radar Chart"
      >
        <defs>
          <linearGradient id="radar-current-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#477B91" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#263B5B" stopOpacity="0.18" />
          </linearGradient>
        </defs>

        {rings.map((ringVal) => {
          const pts = computeRadarPolygonPoints(
            Array(dimensions.length).fill(ringVal),
            cx,
            cy,
            maxR,
          );
          return (
            <g key={ringVal}>
              <polygon
                points={pts.map((p) => p.pointsAttr).join(' ')}
                fill="none"
                stroke="var(--theme-border)"
                strokeWidth="1"
              />
              <text
                x={cx}
                y={cy - (maxR * ringVal) / 100 - 3}
                textAnchor="middle"
                className="fill-[var(--theme-secondary)] font-mono text-[9px] tabular-nums"
              >
                {ringVal}
              </text>
            </g>
          );
        })}

        {dimensions.map((dim, idx) => {
          const angle = (Math.PI * 2 * idx) / dimensions.length - Math.PI / 2;
          const endX = cx + Math.cos(angle) * maxR;
          const endY = cy + Math.sin(angle) * maxR;
          const labelX = cx + Math.cos(angle) * (maxR + 22);
          const labelY = cy + Math.sin(angle) * (maxR + 20);
          const isActive = dim.key === activeKey;

          return (
            <g key={dim.key}>
              <line
                x1={cx}
                y1={cy}
                x2={endX}
                y2={endY}
                stroke={isActive ? 'var(--theme-accent)' : 'var(--theme-border)'}
                strokeWidth={isActive ? '1.4' : '1'}
              />
              <text
                x={labelX}
                y={labelY + 3}
                textAnchor={
                  Math.abs(Math.cos(angle)) < 0.2
                    ? 'middle'
                    : Math.cos(angle) > 0
                      ? 'start'
                      : 'end'
                }
                onClick={() => onSelectDimension(dim.key)}
                className={`cursor-pointer font-sans text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'fill-[var(--theme-primary)] font-semibold'
                    : 'fill-[var(--theme-secondary)] hover:fill-[var(--theme-text)]'
                }`}
              >
                {dim.label[lang]}
              </text>
            </g>
          );
        })}

        <polygon
          points={prevPts.map((p) => p.pointsAttr).join(' ')}
          fill="rgba(100, 116, 139, 0.08)"
          stroke="var(--theme-secondary)"
          strokeWidth="1.25"
          strokeDasharray="4 3"
          className="transition-all duration-500"
        />

        <polygon
          points={currentPts.map((p) => p.pointsAttr).join(' ')}
          fill="url(#radar-current-fill)"
          stroke="var(--theme-primary)"
          strokeWidth="2.2"
          className="transition-all duration-500"
        />

        {currentPts.map((pt, idx) => {
          const dim = dimensions[idx];
          const isSelected = dim.key === activeKey || hoveredIndex === idx;
          return (
            <g
              key={dim.key}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => onSelectDimension(dim.key)}
            >
              {isSelected && (
                <circle cx={pt.x} cy={pt.y} r="9" fill={dim.accentColor} fillOpacity="0.18" />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 5 : 3.5}
                fill={dim.accentColor}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
