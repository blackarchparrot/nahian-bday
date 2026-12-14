import {Sparkles} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';
import {HologramCanvas} from './HologramCanvas';

interface HologramStageProps {
  lang: LangCode;
  celebrationActive: boolean;
  onQuickCelebrate: () => void;
}

export function HologramStage({lang, celebrationActive, onQuickCelebrate}: HologramStageProps) {
  const displayName =
    lang === 'bn' ? BIRTHDAY_CONFIG.recipient.bnName : BIRTHDAY_CONFIG.recipient.name;

  return (
    <section
      aria-label="NahiaN Hologram"
      className="surface-card flex flex-col items-center rounded-2xl p-3.5"
    >
      <div className="mb-2.5 flex w-full items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] tracking-wider uppercase text-[var(--theme-accent)]">
            {lang === 'bn' ? 'হলোগ্রাম' : 'Hologram'}
          </p>
          <h2 className="font-display text-sm font-semibold text-[var(--theme-primary)]">
            {displayName}{' '}
            <span className="font-normal text-[var(--theme-secondary)]">
              · {lang === 'bn' ? `বয়স ${BIRTHDAY_CONFIG.recipient.age}` : `Age ${BIRTHDAY_CONFIG.recipient.age}`}
            </span>
          </h2>
        </div>
        <span className="font-mono text-[10px] text-[var(--theme-secondary)]">
          {celebrationActive
            ? lang === 'bn'
              ? 'উৎসব চলছে'
              : 'Party Active'
            : lang === 'bn'
              ? 'প্রস্তুত'
              : 'Ready'}
        </span>
      </div>

      <button
        type="button"
        onClick={() => soundEngine.playHologramPulse()}
        aria-label={lang === 'bn' ? 'হলোগ্রাম পালস শুনুন' : 'Ping Hologram'}
        className="holo-chamber group relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl p-1.5 transition-transform active:scale-[0.99]"
      >
        <HologramCanvas celebrationActive={celebrationActive} />
      </button>

      <button
        type="button"
        onClick={() => {
          soundEngine.playButtonTap();
          onQuickCelebrate();
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-accent)] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-95 active:scale-[0.98] whitespace-nowrap"
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">
          {celebrationActive
            ? lang === 'bn'
              ? 'আবার কনফেটি ফাটান!'
              : 'Replay Birthday Confetti'
            : BIRTHDAY_CONFIG.birthdayProtocol.ctaLabel[lang]}
        </span>
      </button>
    </section>
  );
}
