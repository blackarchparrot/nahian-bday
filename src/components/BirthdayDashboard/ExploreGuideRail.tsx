import {useEffect, useState} from 'react';
import {ArrowDown, ArrowUp, BookHeart, Laugh, MessageCircleHeart} from 'lucide-react';
import {LangCode} from '../../config/birthday.config';
import {soundEngine} from '../../utils/soundEffects';

interface ExploreGuideRailProps {
  lang: LangCode;
}

type GuideTarget = 'top' | 'fun-roast-section' | 'gossip-feed-section' | 'guestbook-section';

export function ExploreGuideRail({lang}: ExploreGuideRailProps) {
  const [scrollPct, setScrollPct] = useState(0);
  const [activeTarget, setActiveTarget] = useState<GuideTarget>('top');

  useEffect(() => {
    const updateScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 20 ? Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))) : 0;
      setScrollPct(pct);

      const guestbookEl = document.getElementById('guestbook-section');
      const gossipEl = document.getElementById('gossip-feed-section');
      const roastEl = document.getElementById('fun-roast-section');
      if (guestbookEl && guestbookEl.getBoundingClientRect().top < window.innerHeight * 0.65) {
        setActiveTarget('guestbook-section');
      } else if (gossipEl && gossipEl.getBoundingClientRect().top < window.innerHeight * 0.62) {
        setActiveTarget('gossip-feed-section');
      } else if (roastEl && roastEl.getBoundingClientRect().top < window.innerHeight * 0.68) {
        setActiveTarget('fun-roast-section');
      } else {
        setActiveTarget('top');
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, {passive: true});
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const jumpTo = (target: GuideTarget) => {
    soundEngine.playButtonTap();
    setActiveTarget(target);
    if (target === 'top') {
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }
    const el = document.getElementById(target);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <aside
      aria-label={lang === 'bn' ? 'নিচে দেখার গাইড' : 'Explore Sections Slider'}
      data-testid="explore-guide-rail"
      className="fixed right-1.5 top-1/2 z-30 flex w-[48px] -translate-y-1/2 flex-col items-center gap-1.5 rounded-2xl border border-[var(--theme-border)]/90 bg-[var(--theme-surface)]/85 p-1 shadow-xl backdrop-blur-md lg:right-2 lg:w-[116px] lg:gap-2 lg:p-2"
    >
      <div className="flex flex-col items-center gap-0.5 text-center text-[9px] font-extrabold tracking-tight text-[var(--theme-primary)] lg:flex-row lg:gap-1 lg:text-[10px] lg:tracking-wide whitespace-nowrap">
        <ArrowDown className="h-3 w-3 animate-bounce text-[#E11D48] lg:h-3.5 lg:w-3.5" />
        <span className="lg:hidden">{lang === 'bn' ? 'নিচে' : 'More'}</span>
        <span className="hidden lg:inline">{lang === 'bn' ? 'আরও দেখুন' : 'Explore Down'}</span>
      </div>

      {/* Interactive Mini Track Slider */}
      <div className="flex w-full items-center gap-1 lg:gap-1.5 lg:px-0.5">
        <div
          aria-hidden="true"
          className="relative h-28 w-1.5 shrink-0 rounded-full bg-[var(--theme-border)] lg:w-2"
        >
          <div
            className="w-full rounded-full bg-gradient-to-b from-[#0EA5E9] to-[#263B5B] transition-all duration-150"
            style={{height: `${Math.max(16, scrollPct)}%`}}
          />
          <div
            className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0284C7] bg-white shadow-sm transition-all duration-150 lg:h-3.5 lg:w-3.5"
            style={{top: `${Math.min(92, Math.max(8, scrollPct))}%`}}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <button
            type="button"
            onClick={() => jumpTo('top')}
            aria-label={lang === 'bn' ? 'শুরুতে যান' : 'Jump to Top'}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[8.5px] font-bold leading-none transition-colors lg:flex-row lg:justify-start lg:gap-1.5 lg:px-2 lg:py-1.5 lg:text-left lg:text-[11px] lg:leading-normal whitespace-nowrap ${
              activeTarget === 'top'
                ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                : 'text-[var(--theme-secondary)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-primary)]'
            }`}
          >
            <ArrowUp className="h-3 w-3 shrink-0" />
            <span>{lang === 'bn' ? 'শুরু' : 'Top'}</span>
          </button>

          <button
            type="button"
            onClick={() => jumpTo('fun-roast-section')}
            aria-label={lang === 'bn' ? 'মজার বাটন দেখুন' : 'Jump to Fun Roast Buttons'}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[8.5px] font-bold leading-none transition-colors lg:flex-row lg:justify-start lg:gap-1.5 lg:px-2 lg:py-1.5 lg:text-left lg:text-[11px] lg:leading-normal whitespace-nowrap ${
              activeTarget === 'fun-roast-section'
                ? 'bg-[#0284C7] text-white shadow-xs'
                : 'text-[var(--theme-secondary)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-primary)]'
            }`}
          >
            <Laugh className="h-3 w-3 shrink-0" />
            <span className="lg:hidden">{lang === 'bn' ? 'মজা' : 'Roast'}</span>
            <span className="hidden lg:inline">{lang === 'bn' ? 'মজার বাটন' : 'Fun Roast'}</span>
          </button>

          <button
            type="button"
            onClick={() => jumpTo('gossip-feed-section')}
            aria-label={lang === 'bn' ? 'গোপন খবর দেখুন' : 'Jump to Friend Gossip Feed'}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[8.5px] font-bold leading-none transition-colors lg:flex-row lg:justify-start lg:gap-1.5 lg:px-2 lg:py-1.5 lg:text-left lg:text-[11px] lg:leading-normal whitespace-nowrap ${
              activeTarget === 'gossip-feed-section'
                ? 'bg-[#E11D48] text-white shadow-xs'
                : 'text-[var(--theme-secondary)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-primary)]'
            }`}
          >
            <MessageCircleHeart className="h-3 w-3 shrink-0" />
            <span className="lg:hidden">{lang === 'bn' ? 'খবর' : 'Feed'}</span>
            <span className="hidden lg:inline">{lang === 'bn' ? 'গোপন খবর' : 'Gossip Feed'}</span>
          </button>

          <button
            type="button"
            onClick={() => jumpTo('guestbook-section')}
            aria-label={lang === 'bn' ? 'শুভেচ্ছা খাতা দেখুন' : 'Jump to Guestbook'}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[8.5px] font-bold leading-none transition-colors lg:flex-row lg:justify-start lg:gap-1.5 lg:px-2 lg:py-1.5 lg:text-left lg:text-[11px] lg:leading-normal whitespace-nowrap ${
              activeTarget === 'guestbook-section'
                ? 'bg-[#0F766E] text-white shadow-xs'
                : 'text-[var(--theme-secondary)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-primary)]'
            }`}
          >
            <BookHeart className="h-3 w-3 shrink-0" />
            <span className="lg:hidden">{lang === 'bn' ? 'শুভেচ্ছা' : 'Wishes'}</span>
            <span className="hidden lg:inline">{lang === 'bn' ? 'শুভেচ্ছা খাতা' : 'Guestbook'}</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => jumpTo('guestbook-section')}
        aria-label={lang === 'bn' ? 'নিচে যান' : 'Scroll to Bottom'}
        className="flex w-full items-center justify-center gap-0.5 rounded-lg bg-[var(--theme-surface-muted)]/90 px-1 py-1 text-[8.5px] font-bold text-[var(--theme-primary)] transition-colors hover:bg-[var(--theme-border)]/50 lg:gap-1 lg:px-2 lg:text-[10px] whitespace-nowrap"
      >
        <span className="font-mono tabular-nums">{scrollPct}%</span>
        <span className="hidden lg:inline">·</span>
        <span className="hidden lg:inline">{lang === 'bn' ? 'নিচে যান ↓' : 'Bottom ↓'}</span>
        <span className="lg:hidden">↓</span>
      </button>
    </aside>
  );
}
