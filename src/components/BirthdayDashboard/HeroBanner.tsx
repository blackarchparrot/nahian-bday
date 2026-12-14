import {useEffect, useState} from 'react';
import {motion} from 'motion/react';
import {Cake, Calendar, Clock, ShieldAlert} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {formatLiveClock12h, getDaysUntilBirthday} from '../../utils/birthdayEngine';

interface HeroBannerProps {
  lang: LangCode;
  celebrationActive: boolean;
}

export function HeroBanner({lang, celebrationActive}: HeroBannerProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const clock = formatLiveClock12h(now);
  const daysLeft = getDaysUntilBirthday(now, 12, 12);
  const displayName =
    lang === 'bn' ? BIRTHDAY_CONFIG.recipient.bnName : BIRTHDAY_CONFIG.recipient.name;

  return (
    <motion.section
      aria-label="Birthday Hero Summary"
      initial={{opacity: 0, y: 8}}
      animate={{opacity: 1, y: 0}}
      transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
      className="surface-card mb-4 overflow-hidden rounded-xl px-4 py-3"
    >
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        {/* Compact Name, Age 21 & Birth Status */}
        <div className="flex items-center gap-3">
          <motion.div
            initial={{scale: 0.92}}
            animate={{scale: 1}}
            transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#263B5B] via-[#3B6483] to-[#477B91] text-white shadow-sm"
          >
            <span className="text-[9px] font-semibold leading-none tracking-wider uppercase text-sky-200">
              {lang === 'bn' ? 'বয়স' : 'AGE'}
            </span>
            <motion.span
              animate={{scale: celebrationActive ? [1, 1.08, 1] : 1}}
              transition={{duration: 1.4, repeat: celebrationActive ? Infinity : 0}}
              className="mt-0.5 font-display text-lg font-extrabold leading-none tabular-nums"
            >
              {BIRTHDAY_CONFIG.recipient.age}
            </motion.span>
          </motion.div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h1 className="font-display text-xl font-extrabold tracking-tight text-[var(--theme-primary)] sm:text-2xl">
                {displayName}
              </h1>
              <span className="font-display text-xs font-semibold text-[var(--theme-accent)] sm:text-sm">
                {lang === 'bn'
                  ? `· শুভ ২১তম জন্মদিন`
                  : `· Level ${BIRTHDAY_CONFIG.recipient.age} Edition`}
              </span>
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[var(--theme-secondary)]">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--theme-text)]">
                <Cake className="h-3 w-3 text-[var(--theme-accent)]" />
                <span>
                  {lang === 'bn'
                    ? `জন্মদিন: ${BIRTHDAY_CONFIG.recipient.birthdayLabel.bn}`
                    : `Birthday: ${BIRTHDAY_CONFIG.recipient.birthdayLabel.en}`}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[var(--theme-secondary)]" />
                <span>
                  {lang === 'bn'
                    ? `জন্ম: ${BIRTHDAY_CONFIG.recipient.birthDateLabel.bn}`
                    : `Born ${BIRTHDAY_CONFIG.recipient.birthDateLabel.en}`}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[var(--theme-primary)] tabular-nums">
                {daysLeft === 0
                  ? lang === 'bn'
                    ? 'আজই জন্মদিন!'
                    : 'Today is the Birthday!'
                  : lang === 'bn'
                    ? `পরবর্তী জন্মদিন ${daysLeft} দিন পর`
                    : `${daysLeft}d to Dec 12`}
              </span>
            </div>
          </div>
        </div>

        {/* Compact Live Clock */}
        <div
          data-testid="live-clock"
          className="flex items-center justify-between gap-3 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-1.5 lg:shrink-0"
        >
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent)]" />
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-sm font-bold tracking-tight text-[var(--theme-primary)] tabular-nums">
                {clock.time}
              </span>
              <span className="font-mono text-[10px] font-semibold text-[var(--theme-accent)]">
                {clock.period}
              </span>
            </div>
          </div>
          <span className="border-l border-[var(--theme-border)] pl-2.5 font-mono text-[10px] text-[var(--theme-secondary)] tabular-nums">
            {clock.dateStr}
          </span>
        </div>
      </div>

      {/* Compact Group Photo-Leak Treat Warning */}
      <div
        data-testid="treat-leak-warning"
        role="alert"
        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-[#9F1239]"
      >
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#BE123C]" />
          <span>{BIRTHDAY_CONFIG.recipient.treatLeakWarning[lang]}</span>
        </div>
        <span className="font-mono text-[10px] font-bold text-[#BE123C]">
          {lang === 'bn' ? 'ট্রিট বাধ্যতামূলক' : 'TREAT REQUIRED'}
        </span>
      </div>
    </motion.section>
  );
}
