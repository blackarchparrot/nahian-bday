import {motion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';

interface NameRevealProps {
  lang: LangCode;
  onContinue: () => void;
}

export function NameReveal({lang, onContinue}: NameRevealProps) {
  const displayName =
    lang === 'bn' ? BIRTHDAY_CONFIG.recipient.bnName : BIRTHDAY_CONFIG.recipient.name;

  return (
    <section
      aria-label="Birthday Reveal"
      className="flex min-h-screen w-full flex-col items-center justify-center bg-[var(--theme-bg)] px-6 py-12 text-[var(--theme-text)]"
    >
      <motion.div
        initial={{opacity: 0, y: 12}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
        className="surface-card flex w-full max-w-xl flex-col items-center rounded-2xl p-8 text-center sm:p-10"
      >
        <p className="text-xs font-semibold tracking-widest text-[var(--theme-accent)]">
          {lang === 'bn' ? 'জন্মদিনের বিশেষ অতিথি' : 'BIRTHDAY VIP DETECTED'}
        </p>

        <div className="my-6 h-28 w-28 overflow-hidden rounded-full border-2 border-[var(--theme-border)] bg-[var(--theme-surface-muted)]">
          <img
            src={BIRTHDAY_CONFIG.recipient.profileImage}
            alt={BIRTHDAY_CONFIG.recipient.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top"
          />
        </div>

        <p className="text-xs font-medium tracking-wider text-[var(--theme-secondary)]">
          {lang === 'bn' ? 'শুভ জন্মদিন,' : 'WELCOME BACK,'}
        </p>

        <h1 className="mt-1.5 font-display text-5xl font-bold tracking-tight text-[var(--theme-primary)] sm:text-6xl">
          {displayName}
        </h1>

        <p className="mt-4 text-xs font-medium text-[var(--theme-secondary)]">
          {BIRTHDAY_CONFIG.recipient.classification[lang]} <span aria-hidden="true">·</span>{' '}
          {lang === 'bn'
            ? `বয়স ${BIRTHDAY_CONFIG.recipient.age}`
            : `Level ${BIRTHDAY_CONFIG.recipient.age}`}
        </p>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--theme-secondary)]">
          &ldquo;{BIRTHDAY_CONFIG.recipient.revealSubtitle[lang]}&rdquo;
        </p>

        <button
          type="button"
          onClick={() => {
            soundEngine.playEnterDashboard();
            onContinue();
          }}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--theme-primary)] px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 active:scale-[0.98] whitespace-nowrap"
        >
          <span>{lang === 'bn' ? 'ভেতরে ঢুকুন' : 'Enter Celebration'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </motion.div>
    </section>
  );
}
