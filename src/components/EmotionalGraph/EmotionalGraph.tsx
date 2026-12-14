import {useState} from 'react';
import {HeartPulse} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';

interface EmotionalGraphProps {
  lang: LangCode;
  timeframe: '6m' | '12m';
}

export function EmotionalGraph({lang, timeframe}: EmotionalGraphProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [visibleSeries, setVisibleSeries] = useState<Record<string, boolean>>({
    motivation: true,
    emotionalStability: true,
    socialEnergy: true,
  });

  const seriesList = [
    {
      key: 'motivation' as const,
      label: lang === 'bn' ? 'উৎসাহ' : 'Motivation',
      color: '#263B5B',
    },
    {
      key: 'emotionalStability' as const,
      label: lang === 'bn' ? 'মনের শান্তি' : 'Calmness',
      color: '#477B91',
    },
    {
      key: 'socialEnergy' as const,
      label: lang === 'bn' ? 'আড্ডার এনার্জি' : 'Hangout Energy',
      color: '#B47C55',
    },
  ];

  const data = BIRTHDAY_CONFIG.emotionalTimeline.map((pt) =>
    timeframe === '12m'
      ? {
          ...pt,
          motivation: Math.max(15, pt.motivation - 5),
          emotionalStability: Math.min(98, pt.emotionalStability + 4),
        }
      : pt,
  );

  const width = 460;
  const height = 165;
  const padX = 28;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const getCoords = (key: 'motivation' | 'emotionalStability' | 'socialEnergy') =>
    data.map((pt, idx) => {
      const x = padX + (idx / Math.max(1, data.length - 1)) * plotW;
      const y = padY + plotH - (pt[key] / 100) * plotH;
      return {x, y, value: pt[key], month: pt.month[lang]};
    });

  const toggleSeries = (key: string) => {
    setVisibleSeries((prev) => ({...prev, [key]: !prev[key]}));
  };

  const activePoint = hoveredIdx !== null ? data[hoveredIdx] : data[data.length - 1];

  return (
    <section aria-label="Mood Graph" className="surface-card rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HeartPulse className="h-4 w-4 text-[var(--theme-accent)]" />
          <h3 className="font-display text-base font-semibold text-[var(--theme-primary)]">
            {lang === 'bn' ? 'মেজাজ-মর্জির গ্রাফ' : 'Mood & Energy Timeline'}
          </h3>
        </div>

        <div className="font-mono text-xs tabular-nums text-[var(--theme-secondary)]">
          {activePoint.month[lang]}: {activePoint.motivation}% / {activePoint.emotionalStability}% /{' '}
          {activePoint.socialEnergy}%
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
            {[25, 50, 75, 100].map((val) => {
              const y = padY + plotH - (val / 100) * plotH;
              return (
                <g key={val}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="var(--theme-border)"
                    strokeWidth="1"
                  />
                  <text
                    x={4}
                    y={y + 3}
                    className="fill-[var(--theme-secondary)] font-mono text-[9px] tabular-nums"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {seriesList.map((s) => {
              if (!visibleSeries[s.key]) return null;
              const coords = getCoords(s.key);
              const linePath = coords
                .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
                .join(' ');

              return (
                <g key={s.key}>
                  <path
                    d={linePath}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  {coords.map((c, idx) => (
                    <circle
                      key={`${s.key}-${c.month}`}
                      cx={c.x}
                      cy={c.y}
                      r={hoveredIdx === idx ? 4.5 : 3}
                      fill={s.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.4"
                    />
                  ))}
                </g>
              );
            })}

            {data.map((pt, idx) => {
              const x = padX + (idx / Math.max(1, data.length - 1)) * plotW;
              return (
                <g
                  key={pt.month.en}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x - plotW / 12}
                    y={padY}
                    width={plotW / 6}
                    height={plotH}
                    fill="transparent"
                  />
                  <text
                    x={x}
                    y={height - 2}
                    textAnchor="middle"
                    className={`font-sans text-[10px] ${
                      hoveredIdx === idx
                        ? 'fill-[var(--theme-primary)] font-semibold'
                        : 'fill-[var(--theme-secondary)]'
                    }`}
                  >
                    {pt.month[lang]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-row flex-wrap gap-2 sm:w-40 sm:flex-col">
          {seriesList.map((s) => {
            const active = visibleSeries[s.key];
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleSeries(s.key)}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                  active
                    ? 'border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-[var(--theme-text)]'
                    : 'border-transparent bg-transparent text-[var(--theme-secondary)] opacity-55'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{backgroundColor: s.color}}
                />
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
