import {motion} from 'motion/react';
import {ArrowLeft, Compass, PartyPopper, Sparkles} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {HologramCanvas} from '../HolographicAI/HologramCanvas';

interface BirthdayCelebrationViewProps {
  lang: LangCode;
  celebrationActive: boolean;
  onAuthorize: () => void;
  onOpenWorkstation: () => void;
  onExploreMore: () => void;
}

export function BirthdayCelebrationView({
  lang,
  celebrationActive,
  onAuthorize,
  onOpenWorkstation,
  onExploreMore,
}: BirthdayCelebrationViewProps) {
  const displayName =
    lang === 'bn' ? BIRTHDAY_CONFIG.recipient.bnName : BIRTHDAY_CONFIG.recipient.name;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-8 sm:py-10">
      <div className="surface-card w-full rounded-3xl p-6 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[260px_1fr]">
          <div className="holo-chamber flex flex-col items-center justify-center overflow-hidden rounded-2xl p-2">
            <HologramCanvas celebrationActive={celebrationActive} />
          </div>

          <div className="text-center lg:text-left">
            <p className="text-xs font-semibold tracking-wider text-[var(--theme-accent)]">
              {celebrationActive
                ? BIRTHDAY_CONFIG.birthdayProtocol.activationHeadline[lang]
                : BIRTHDAY_CONFIG.birthdayProtocol.alertHeader[lang]}
            </p>

            {!celebrationActive ? (
              <>
                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--theme-primary)] sm:text-4xl text-balance">
                  {lang === 'bn'
                    ? `${displayName}-এর জন্মদিনের সারপ্রাইজ!`
                    : `${displayName}'s Birthday Surprise Is Ready`}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--theme-secondary)] sm:text-base">
                  {BIRTHDAY_CONFIG.birthdayProtocol.readySubtitle[lang]}
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <button
                    type="button"
                    onClick={onAuthorize}
                    className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#263B5B] via-[#2563EB] to-[#0891B2] px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:scale-[1.02] hover:shadow-lg active:scale-95 whitespace-nowrap"
                  >
                    <Sparkles className="h-4 w-4 text-[#FDE047]" />
                    <span>{BIRTHDAY_CONFIG.birthdayProtocol.ctaLabel[lang]}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenWorkstation}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0EA5E9] px-5 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:scale-[1.02] hover:shadow-lg active:scale-95 whitespace-nowrap"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{lang === 'bn' ? 'হোম পেজে ফিরুন' : 'Back to Home'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExploreMore}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B45309] to-[#E11D48] px-5 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:scale-[1.02] hover:shadow-lg active:scale-95 whitespace-nowrap"
                  >
                    <Compass className="h-4 w-4" />
                    <span>{lang === 'bn' ? 'আরও দেখুন' : 'Explore More'}</span>
                  </button>
                </div>
              </>
            ) : (
              <motion.div
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.4}}
              >
                <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--theme-primary)] sm:text-5xl text-balance">
                  {lang === 'bn'
                    ? `শুভ জন্মদিন, ${displayName}!`
                    : `Happy Birthday, ${displayName}!`}
                </h1>

                <p className="mt-3 text-xs font-semibold text-[var(--theme-accent)]">
                  {BIRTHDAY_CONFIG.birthdayProtocol.celebrationMessage[lang]}
                </p>

                <div className="mt-5 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] p-5 text-left">
                  <p className="text-sm leading-relaxed text-[var(--theme-text)] sm:text-base">
                    {BIRTHDAY_CONFIG.birthdayProtocol.personalNote[lang]}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[var(--theme-accent)]">
                    {BIRTHDAY_CONFIG.birthdayProtocol.treatReminder[lang]}
                  </p>
                  <p className="mt-4 font-mono text-xs text-[var(--theme-secondary)]">
                    — {BIRTHDAY_CONFIG.developer.signature[lang]}
                  </p>
                </div>

                {/* Prioritized Eye-Catching Back to Home & Explore More CTA Strip */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <button
                    type="button"
                    onClick={onOpenWorkstation}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] via-[#0284C7] to-[#2563EB] px-5 py-3 text-xs font-extrabold text-white shadow-md transition-all hover:scale-[1.03] hover:shadow-lg active:scale-95 whitespace-nowrap sm:text-sm"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{lang === 'bn' ? 'হোম পেজে ফিরুন' : 'Back to Home'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExploreMore}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D97706] via-[#EA580C] to-[#E11D48] px-5 py-3 text-xs font-extrabold text-white shadow-md transition-all hover:scale-[1.03] hover:shadow-lg active:scale-95 whitespace-nowrap sm:text-sm"
                  >
                    <Compass className="h-4 w-4" />
                    <span>{lang === 'bn' ? 'আরও দেখুন' : 'Explore More'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onAuthorize}
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-[var(--theme-primary)] bg-[var(--theme-surface)] px-4 py-2.5 text-xs font-bold text-[var(--theme-primary)] transition-all hover:bg-[var(--theme-surface-muted)] active:scale-95 whitespace-nowrap"
                  >
                    <PartyPopper className="h-4 w-4 text-[var(--theme-accent)]" />
                    <span>{lang === 'bn' ? 'আবার কনফেটি ফাটান!' : 'Replay Confetti'}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
