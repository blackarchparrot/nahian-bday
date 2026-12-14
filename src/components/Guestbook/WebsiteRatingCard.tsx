import {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {CheckCircle2, Star, Users} from 'lucide-react';
import {LangCode} from '../../config/birthday.config';
import {
  submitWebsiteRating,
  subscribeWebsiteRatings,
} from '../../services/guestbookService';
import {RatingSummary} from '../../utils/guestbookEngine';
import {soundEngine} from '../../utils/soundEffects';

interface WebsiteRatingCardProps {
  lang: LangCode;
  uid: string | null;
  authReady: boolean;
  authError: string | null;
}

const EMPTY_SUMMARY: RatingSummary = {
  totalCount: 0,
  sumRatings: 0,
  average: 0,
  counts: {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0},
};

export function WebsiteRatingCard({
  lang,
  uid,
  authReady,
  authError,
}: WebsiteRatingCardProps) {
  const [summary, setSummary] = useState<RatingSummary>(EMPTY_SUMMARY);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverStar, setHoverStar] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !uid) return;
    const unsub = subscribeWebsiteRatings(
      uid,
      ({summary: nextSummary, userRating: nextUserRating}) => {
        setSummary(nextSummary);
        setUserRating(nextUserRating);
        setErrorMsg(null);
      },
      (err) => {
        setErrorMsg(err.message);
      },
    );
    return unsub;
  }, [authReady, uid]);

  const handleSelectStar = async (star: number) => {
    if (!uid || submitting) return;
    soundEngine.playSparkleReveal();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await submitWebsiteRating(uid, star);
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2400);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'রেটিং সেভ করা যায়নি। আবার চেষ্টা করুন।'
            : 'Failed to save rating. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeStarDisplay = hoverStar ?? userRating ?? 0;

  return (
    <section
      id="website-rating-section"
      aria-label={lang === 'bn' ? 'ওয়েবসাইট রেটিং' : 'Website Rating'}
      data-testid="website-rating-card"
      className="surface-card scroll-mt-20 rounded-2xl p-5"
    >
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* Left: Interactive 1-5 Star Selector */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--theme-primary)] text-white shadow-xs">
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[var(--theme-primary)]">
                {lang === 'bn'
                  ? 'নাহিয়ানের এই ওয়েবসাইটটি কেমন লাগলো?'
                  : 'Rate NahiaN’s Birthday Experience'}
              </h2>
              <p className="text-xs text-[var(--theme-secondary)]">
                {lang === 'bn'
                  ? 'তারায় ক্লিক করে আপনার আসল রেটিং দিন (চাইলে পরে পরিবর্তনও করতে পারবেন)'
                  : 'Tap a star to submit or update your rating in real time.'}
              </p>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label={lang === 'bn' ? '১ থেকে ৫ স্টার রেটিং' : '1 to 5 star rating'}
            className="mt-3.5 flex flex-wrap items-center gap-2"
            onMouseLeave={() => setHoverStar(null)}
          >
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= activeStarDisplay;
              const isSelected = userRating === star;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={!uid || submitting}
                  aria-label={lang === 'bn' ? `${star} স্টার দিন` : `Rate ${star} out of 5 stars`}
                  onMouseEnter={() => setHoverStar(star)}
                  onFocus={() => setHoverStar(star)}
                  onBlur={() => setHoverStar(null)}
                  onClick={() => void handleSelectStar(star)}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)] active:scale-90 disabled:opacity-50 ${
                    filled
                      ? 'border-amber-400/70 bg-amber-500/12 text-amber-500 shadow-xs'
                      : 'border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-[var(--theme-secondary)] hover:border-amber-400/60 hover:text-amber-500'
                  }`}
                >
                  <Star
                    className={`h-5 w-5 transition-transform ${
                      filled ? 'scale-105 fill-amber-400 text-amber-500' : ''
                    }`}
                  />
                </button>
              );
            })}

            <AnimatePresence mode="wait">
              {justSaved ? (
                <motion.span
                  key="saved"
                  initial={{opacity: 0, scale: 0.9, y: 2}}
                  animate={{opacity: 1, scale: 1, y: 0}}
                  exit={{opacity: 0}}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/12 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'bn' ? 'ধন্যবাদ! রেটিং সেভ হয়েছে' : 'Saved! Thank you'}
                  </span>
                </motion.span>
              ) : userRating !== null ? (
                <span className="text-xs font-medium text-[var(--theme-secondary)]">
                  {lang === 'bn'
                    ? `আপনার রেটিং: ${userRating} ★`
                    : `Your rating: ${userRating} ★`}
                </span>
              ) : null}
            </AnimatePresence>
          </div>

          {(errorMsg || authError) && (
            <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
              {lang === 'bn'
                ? 'Firebase অনুমতি বা সংযোগ না থাকায় রেটিং এখন আপডেট করা যাচ্ছে না।'
                : 'Rating sync unavailable right now (check Firebase Anonymous Auth / rules).'}
            </p>
          )}
        </div>

        {/* Right: Live Average Score & Distribution */}
        <div className="flex items-center gap-5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/70 px-4 py-3 md:min-w-[310px]">
          <div className="text-center">
            <div
              data-testid="rating-average-value"
              className="font-display text-3xl font-extrabold leading-none tracking-tight text-[var(--theme-primary)] tabular-nums"
            >
              {summary.totalCount > 0 ? summary.average.toFixed(1) : '0.0'}
            </div>
            <div className="mt-1 flex items-center justify-center gap-0.5 text-amber-500">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-3 w-3 ${
                    n <= Math.round(summary.average)
                      ? 'fill-amber-400 text-amber-500'
                      : 'text-[var(--theme-border)]'
                  }`}
                />
              ))}
            </div>
            <p
              data-testid="rating-total-count"
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--theme-secondary)] tabular-nums"
            >
              <Users className="h-3 w-3" />
              <span>
                {lang === 'bn'
                  ? `${summary.totalCount} জন ভোট দিয়েছেন`
                  : `${summary.totalCount} ${summary.totalCount === 1 ? 'rating' : 'ratings'}`}
              </span>
            </p>
          </div>

          <div className="flex-1 space-y-1">
            {(['5', '4', '3', '2', '1'] as const).map((starKey) => {
              const count = summary.counts[starKey] ?? 0;
              const pct =
                summary.totalCount > 0 ? Math.round((count / summary.totalCount) * 100) : 0;
              return (
                <div key={starKey} className="flex items-center gap-2 text-[10px]">
                  <span className="w-4 font-mono font-semibold text-[var(--theme-secondary)] tabular-nums">
                    {starKey}★
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--theme-border)]">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all duration-300"
                      style={{width: `${pct}%`}}
                    />
                  </div>
                  <span className="w-5 text-right font-mono text-[var(--theme-secondary)] tabular-nums">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
