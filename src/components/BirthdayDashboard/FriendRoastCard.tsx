import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowRight,
  Camera,
  ChevronRight,
  Compass,
  Flame,
  Heart,
  Laugh,
  MessageCircleHeart,
  MousePointerClick,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {BIRTHDAY_CONFIG, LangCode} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';

interface FriendRoastCardProps {
  lang: LangCode;
  onTriggerSurprisePopup: () => void;
}

const ROAST_BUTTON_STYLES: Record<
  string,
  {
    icon: typeof Compass;
    idleBg: string;
    iconBg: string;
    iconColor: string;
    borderHover: string;
  }
> = {
  horoscope: {
    icon: Compass,
    idleBg: 'linear-gradient(135deg, rgba(14,165,233,0.12) 0%, rgba(56,189,248,0.04) 100%)',
    iconBg: 'rgba(14, 165, 233, 0.16)',
    iconColor: '#0284C7',
    borderHover: 'hover:border-sky-500/70',
  },
  treat: {
    icon: Camera,
    idleBg: 'linear-gradient(135deg, rgba(244,63,94,0.12) 0%, rgba(251,113,133,0.04) 100%)',
    iconBg: 'rgba(244, 63, 94, 0.16)',
    iconColor: '#E11D48',
    borderHover: 'hover:border-rose-500/70',
  },
  marriage: {
    icon: Heart,
    idleBg: 'linear-gradient(135deg, rgba(245,158,11,0.13) 0%, rgba(251,211,36,0.04) 100%)',
    iconBg: 'rgba(245, 158, 11, 0.18)',
    iconColor: '#D97706',
    borderHover: 'hover:border-amber-500/70',
  },
  truth: {
    icon: Sparkles,
    idleBg: 'linear-gradient(135deg, rgba(16,185,129,0.13) 0%, rgba(52,211,153,0.04) 100%)',
    iconBg: 'rgba(16, 185, 129, 0.16)',
    iconColor: '#059669',
    borderHover: 'hover:border-emerald-500/70',
  },
};

const GOSSIP_META = [
  {emoji: '🤫', accent: '#0284C7', tint: 'rgba(14, 165, 233, 0.08)', tagBn: 'তাজা খবর', tagEn: 'LIVE RUMOR'},
  {emoji: '☕', accent: '#D97706', tint: 'rgba(245, 158, 11, 0.09)', tagBn: 'আড্ডা অ্যালার্ট', tagEn: 'TEA RADAR'},
  {emoji: '📵', accent: '#E11D48', tint: 'rgba(244, 63, 94, 0.08)', tagBn: 'সতর্কতা', tagEn: 'TREAT DODGE'},
  {emoji: '🎂', accent: '#7C3AED', tint: 'rgba(124, 58, 237, 0.08)', tagBn: 'বয়স আপডেট', tagEn: 'LEVEL 21'},
];

export function FriendRoastCard({lang, onTriggerSurprisePopup}: FriendRoastCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reactions, setReactions] = useState<Record<string, number>>({});
  const [activeGossipIdx, setActiveGossipIdx] = useState<number>(0);

  const selectedIndex = selectedId
    ? BIRTHDAY_CONFIG.roastActions.findIndex((r) => r.id === selectedId)
    : -1;
  const selectedRoast =
    selectedIndex >= 0 ? BIRTHDAY_CONFIG.roastActions[selectedIndex] : null;

  const handleSelectOption = (id: string) => {
    soundEngine.playSparkleReveal();
    setSelectedId(id);
  };

  const handleNextRoast = () => {
    const actions = BIRTHDAY_CONFIG.roastActions;
    const nextIdx = (selectedIndex + 1) % actions.length;
    handleSelectOption(actions[nextIdx].id);
  };

  const handleReact = (emojiKey: string) => {
    soundEngine.playButtonTap();
    setReactions((prev) => ({
      ...prev,
      [emojiKey]: (prev[emojiKey] ?? 0) + 1,
    }));
  };

  const handleCycleGossip = () => {
    soundEngine.playMeterTap();
    setActiveGossipIdx((prev) => (prev + 1) % BIRTHDAY_CONFIG.gossipFeed.length);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Eye-Catching Interactive Fun Roast Buttons */}
      <section
        id="fun-roast-section"
        aria-label="Fun Roast Buttons"
        className="surface-card scroll-mt-20 rounded-2xl p-5"
      >
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#263B5B] to-[#0EA5E9] text-white shadow-sm">
              <Laugh className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[var(--theme-primary)]">
                {lang === 'bn' ? 'মজার বাটন' : 'Fun Roast Buttons'}
              </h2>
              <p className="flex items-center gap-1 text-[11px] font-medium text-[var(--theme-accent)]">
                <MousePointerClick className="h-3 w-3 shrink-0" />
                <span>
                  {lang === 'bn'
                    ? 'উত্তর দেখতে যেকোনো বাটনে ক্লিক করুন!'
                    : 'Click any button below to reveal a surprise!'}
                </span>
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-[#B45309]">
            <Flame className="h-3 w-3" />
            <span>{lang === 'bn' ? 'ট্যাপ করুন' : 'TAP TO PLAY'}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {BIRTHDAY_CONFIG.roastActions.map((action) => {
            const active = action.id === selectedId;
            const styleCfg = ROAST_BUTTON_STYLES[action.id] ?? ROAST_BUTTON_STYLES.truth;
            const Icon = styleCfg.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => handleSelectOption(action.id)}
                style={!active ? {background: styleCfg.idleBg} : undefined}
                className={`group flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-xs font-bold transition-all active:scale-[0.97] ${
                  active
                    ? 'border-[#0EA5E9] bg-gradient-to-r from-[#1E3A5F] via-[#2563EB] to-[#0891B2] text-white shadow-lg ring-2 ring-[#38BDF8]/35'
                    : `border-[var(--theme-border)] text-[var(--theme-primary)] shadow-xs hover:-translate-y-0.5 hover:shadow-md ${styleCfg.borderHover}`
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110"
                    style={{
                      backgroundColor: active ? 'rgba(255,255,255,0.18)' : styleCfg.iconBg,
                    }}
                  >
                    <Icon
                      className="h-3.5 w-3.5"
                      style={{color: active ? '#FDE047' : styleCfg.iconColor}}
                    />
                  </span>
                  <span className="leading-snug">{action.buttonLabel[lang]}</span>
                </span>
                <ChevronRight
                  className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                    active ? 'text-[#FDE047]' : 'text-[var(--theme-accent)]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {selectedRoast ? (
            <motion.div
              key={selectedRoast.id}
              initial={{opacity: 0, y: 12, scale: 0.94}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: -6, scale: 0.96}}
              transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
              data-testid="roast-answer-box"
              className="roast-answer-box mt-4 rounded-xl p-4 text-white"
            >
              <span aria-hidden="true" className="roast-answer-shimmer" />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#BAE6FD]">
                    <Sparkles className="roast-glitter-star h-3.5 w-3.5 shrink-0 text-[#FDE047]" />
                    <span>{selectedRoast.title[lang]}</span>
                  </p>
                  <Sparkles
                    aria-hidden="true"
                    className="roast-glitter-star h-3.5 w-3.5 shrink-0 text-[#FDE047]"
                    style={{animationDelay: '0.6s'}}
                  />
                </div>

                <motion.p
                  key={`${selectedRoast.id}-text-${lang}`}
                  initial={{opacity: 0, y: 6}}
                  animate={{opacity: 1, y: 0}}
                  transition={{duration: 0.22, delay: 0.06}}
                  className="mt-2.5 text-xs leading-relaxed text-[#F8FAFC] sm:text-[13px]"
                >
                  {selectedRoast.verdict[lang]}
                </motion.p>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    {(['😂', '🔥', '💸'] as const).map((emoji) => {
                      const rKey = `${selectedRoast.id}-${emoji}`;
                      const count = reactions[rKey] ?? 0;
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleReact(rKey)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[11px] font-medium text-white transition-transform hover:bg-white/20 active:scale-90"
                        >
                          <span>{emoji}</span>
                          {count > 0 && <span className="tabular-nums text-[#FDE047]">{count}</span>}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextRoast}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#BAE6FD] transition-colors hover:text-white whitespace-nowrap"
                  >
                    <span>{lang === 'bn' ? 'পরবর্তী মজা' : 'Next Roast'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="roast-placeholder"
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              data-testid="roast-empty-hint"
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--theme-accent)]/55 bg-[var(--theme-accent)]/8 px-4 py-3.5 text-center text-xs font-semibold text-[var(--theme-primary)]"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--theme-accent)]" />
              <span>
                {lang === 'bn'
                  ? 'উপরের যেকোনো বাটনে চাপ দিন — সাথে সাথে ঝলমলে উত্তর ভেসে উঠবে!'
                  : 'Click any bright button above — a sparkling answer will pop right up!'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => {
            soundEngine.playButtonTap();
            onTriggerSurprisePopup();
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-amber-500/40 bg-gradient-to-r from-amber-500/12 via-orange-500/10 to-rose-500/12 px-3.5 py-2.5 text-xs font-bold text-[#92400E] transition-all hover:border-amber-500/75 hover:shadow-sm active:scale-[0.98]"
        >
          <ShieldAlert className="h-4 w-4 text-[#D97706]" />
          <span>{lang === 'bn' ? 'আরেকটা গোপন মেসেজ দেখুন' : 'Show Secret Friend Alert'}</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#D97706]" />
        </button>
      </section>

      {/* Eye-Catching Friend Gossip Feed */}
      <section
        id="gossip-feed-section"
        aria-label="Friend Updates"
        className="surface-card scroll-mt-20 rounded-2xl p-5"
      >
        <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#9F1239] to-[#E11D48] text-white shadow-sm">
              <MessageCircleHeart className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[var(--theme-primary)]">
                {lang === 'bn' ? 'বন্ধুদের গোপন খবর' : 'Friend Gossip Feed'}
              </h2>
              <p className="text-[11px] text-[var(--theme-secondary)]">
                {lang === 'bn' ? 'ক্লিক করে মজার খবর পড়ুন' : 'Tap a card for sound & spotlight'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCycleGossip}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--theme-primary)] transition-all hover:border-[var(--theme-accent)] active:scale-95 whitespace-nowrap"
          >
            <RefreshCw className="h-3 w-3 text-[var(--theme-accent)]" />
            <span>{lang === 'bn' ? 'হাইলাইট' : 'Next'}</span>
          </button>
        </div>

        <ul className="space-y-2.5">
          {BIRTHDAY_CONFIG.gossipFeed.map((item, idx) => {
            const meta = GOSSIP_META[idx % GOSSIP_META.length];
            const isSpotlight = idx === activeGossipIdx;
            return (
              <li key={idx}>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMeterTap();
                    setActiveGossipIdx(idx);
                  }}
                  style={{backgroundColor: isSpotlight ? meta.tint : undefined}}
                  className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-all active:scale-[0.99] ${
                    isSpotlight
                      ? 'border-[var(--theme-accent)] shadow-sm ring-1 ring-[var(--theme-accent)]/25'
                      : 'border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/75 hover:-translate-y-0.5 hover:border-[var(--theme-accent)]/60 hover:bg-[var(--theme-surface)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--theme-surface)] text-base shadow-xs"
                  >
                    {meta.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider uppercase">
                      <span style={{color: meta.accent}}>
                        {lang === 'bn' ? meta.tagBn : meta.tagEn}
                      </span>
                      <span className="font-mono text-[var(--theme-secondary)]">
                        #{idx + 1}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed font-medium text-[var(--theme-text)]">
                      {item[lang]}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
