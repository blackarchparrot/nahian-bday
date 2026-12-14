import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Activity, Brain, Coffee, HeartHandshake, Moon, RefreshCw, Sparkles} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';

interface LifeMetersCardProps {
  lang: LangCode;
}

const METER_ICONS: Record<string, typeof Moon> = {
  sleep: Moon,
  biryani: Coffee,
  sense: Brain,
  loyalty: HeartHandshake,
};

const METER_TINTS: Record<string, string> = {
  sleep: 'linear-gradient(155deg, rgba(180,124,85,0.11) 0%, rgba(180,124,85,0.03) 100%)',
  biryani: 'linear-gradient(155deg, rgba(71,123,145,0.14) 0%, rgba(0,217,255,0.04) 100%)',
  sense: 'linear-gradient(155deg, rgba(154,105,96,0.12) 0%, rgba(154,105,96,0.03) 100%)',
  loyalty: 'linear-gradient(155deg, rgba(38,59,91,0.13) 0%, rgba(71,123,145,0.05) 100%)',
};

export function LifeMetersCard({lang}: LifeMetersCardProps) {
  const [selectedId, setSelectedId] = useState<string>('biryani');
  const [scanCycle, setScanCycle] = useState(0);

  const radius = 23;
  const circumference = 2 * Math.PI * radius;

  const activeItem =
    BIRTHDAY_CONFIG.lifeMeters.find((item) => item.id === selectedId) ??
    BIRTHDAY_CONFIG.lifeMeters[0];

  const handleRescan = () => {
    soundEngine.playHologramPulse();
    setScanCycle((prev) => prev + 1);
  };

  return (
    <section aria-label="Life Meters" className="surface-card rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-2.5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[var(--theme-accent)]" />
          <h2 className="font-display text-base font-bold text-[var(--theme-primary)]">
            {lang === 'bn' ? 'নাহিয়ানের লাইফ রিপোর্ট' : "NahiaN's Life Report"}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleRescan}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2 py-1 text-[11px] font-semibold text-[var(--theme-primary)] transition-all hover:border-[var(--theme-accent)] active:scale-95 whitespace-nowrap"
        >
          <RefreshCw className="h-3 w-3 text-[var(--theme-accent)]" />
          <span>{lang === 'bn' ? 'আবার স্ক্যান' : 'Re-scan'}</span>
        </button>
      </div>

      {/* Compact 2-cards-per-row grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {BIRTHDAY_CONFIG.lifeMeters.map((item, idx) => {
          const offset = circumference - (item.value / 100) * circumference;
          const Icon = METER_ICONS[item.id] ?? Activity;
          const tintBg = METER_TINTS[item.id] ?? METER_TINTS.loyalty;
          const isSelected = item.id === activeItem.id;
          const gradId = `life-grad-${item.id}-${scanCycle}`;

          return (
            <motion.button
              key={`${item.id}-${scanCycle}`}
              type="button"
              onClick={() => {
                soundEngine.playMeterTap();
                setSelectedId(item.id);
              }}
              initial={{opacity: 0, y: 6}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.3, delay: idx * 0.04}}
              style={{background: tintBg}}
              className={`group flex flex-col items-center rounded-xl border p-2.5 text-center transition-all active:scale-[0.98] ${
                isSelected
                  ? 'border-[var(--theme-accent)] shadow-sm ring-1 ring-[var(--theme-accent)]/30'
                  : 'border-[var(--theme-border)] hover:-translate-y-0.5 hover:border-[var(--theme-accent)]/70'
              }`}
            >
              <div className="mb-1.5 flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 shrink-0" style={{color: item.color}} />
                <span className="text-[11px] font-bold text-[var(--theme-primary)] sm:text-xs">
                  {item.label[lang]}
                </span>
              </div>

              <div className="relative flex h-[60px] w-[60px] items-center justify-center">
                <svg className="h-[60px] w-[60px] -rotate-90" viewBox="0 0 58 58" aria-hidden="true">
                  <defs>
                    <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={item.color} stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.95" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="29"
                    cy="29"
                    r={radius}
                    fill="none"
                    stroke="var(--theme-border)"
                    strokeWidth="5"
                    opacity="0.7"
                  />
                  <motion.circle
                    cx="29"
                    cy="29"
                    r={radius}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{strokeDashoffset: circumference}}
                    animate={{strokeDashoffset: offset}}
                    transition={{duration: 0.75, delay: 0.06 + idx * 0.06, ease: [0.16, 1, 0.3, 1]}}
                  />
                </svg>
                <span className="absolute font-mono text-xs font-extrabold tabular-nums text-[var(--theme-primary)]">
                  {item.value}%
                </span>
              </div>

              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--theme-border)]/80">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${item.color} 0%, #38BDF8 100%)`,
                  }}
                  initial={{width: '0%'}}
                  animate={{width: `${item.value}%`}}
                  transition={{duration: 0.7, delay: 0.08 + idx * 0.06, ease: [0.16, 1, 0.3, 1]}}
                />
              </div>

              <span className="mt-1.5 text-[10px] font-medium text-[var(--theme-secondary)] sm:text-[11px]">
                {item.sublabel[lang]}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Compact Live Commentary Strip */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeItem.id}
          initial={{opacity: 0, y: 4}}
          animate={{opacity: 1, y: 0}}
          exit={{opacity: 0, y: -4}}
          transition={{duration: 0.2}}
          data-testid="life-report-insight"
          className="mt-3 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-2"
        >
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 font-bold text-[var(--theme-primary)]">
              <Sparkles className="h-3 w-3 text-[var(--theme-accent)]" />
              <span>{activeItem.label[lang]}</span>
            </span>
            <span className="font-mono font-bold tabular-nums text-[var(--theme-accent)]">
              {activeItem.value}%
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-[var(--theme-text)]">
            {activeItem.verdict[lang]}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="mt-2.5 flex items-center justify-between border-t border-[var(--theme-border)] pt-2.5 text-[11px] text-[var(--theme-secondary)] tabular-nums">
        <span>
          {lang === 'bn'
            ? `জন্মতারিখ: ${BIRTHDAY_CONFIG.recipient.birthDateLabel.bn}`
            : `DOB: ${BIRTHDAY_CONFIG.recipient.birthDateLabel.en}`}
        </span>
        <span className="font-semibold text-[var(--theme-primary)]">
          {lang === 'bn'
            ? `বয়স ${BIRTHDAY_CONFIG.recipient.age}`
            : `Age ${BIRTHDAY_CONFIG.recipient.age}`}
        </span>
      </div>
    </section>
  );
}
