import {FormEvent, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  AlertCircle,
  BookHeart,
  CheckCircle2,
  EyeOff,
  Flame,
  MessageSquare,
  SearchCheck,
  Send,
  SmilePlus,
  ThumbsDown,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {LangCode} from '../../config/birthday.config';
import {
  clearTypingStatus,
  createComment,
  GuestbookComment,
  moderateDeleteComment,
  moderateHideComment,
  publishTypingStatus,
  subscribeComments,
  subscribeRtdbTypingAndPresence,
  subscribeUserReaction,
  toggleTargetReaction,
} from '../../services/guestbookService';
import {
  formatRelativeTimestamp,
  formatTypingBannerText,
  getCooldownRemainingMs,
  getDisplayAuthor,
  GUESTBOOK_EMOJIS,
  GUESTBOOK_LIMITS,
  isDuplicateSubmission,
  ReactionType,
} from '../../utils/guestbookEngine';
import {soundEngine} from '../../utils/soundEffects';
import {ReplyThread} from './ReplyThread';

interface CommentCardProps {
  comment: GuestbookComment;
  lang: LangCode;
  uid: string | null;
  isAdmin: boolean;
  nowMs: number;
  defaultNickname: string;
}

function CommentCard({
  comment,
  lang,
  uid,
  isAdmin,
  nowMs,
  defaultNickname,
}: CommentCardProps) {
  const [userReaction, setUserReaction] = useState<ReactionType | null>(null);
  const [reacting, setReacting] = useState(false);
  const [showReplies, setShowReplies] = useState(comment.replyCount > 0);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [moderating, setModerating] = useState(false);

  useEffect(() => {
    if (comment.replyCount > 0) {
      setShowReplies(true);
    }
  }, [comment.replyCount]);

  useEffect(() => {
    if (!uid) return;
    return subscribeUserReaction(
      {kind: 'comment', commentId: comment.id, uid},
      setUserReaction,
    );
  }, [comment.id, uid]);

  const handleReaction = async (type: ReactionType) => {
    if (!uid || reacting) return;
    soundEngine.playMeterTap();
    setReacting(true);
    try {
      await toggleTargetReaction(uid, type, {
        kind: 'comment',
        commentId: comment.id,
      });
    } catch {
      // Logged in handleFirestoreError
    } finally {
      setReacting(false);
    }
  };

  const handleHide = async () => {
    if (!isAdmin || moderating) return;
    setModerating(true);
    try {
      await moderateHideComment(comment.id);
    } finally {
      setModerating(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || moderating) return;
    setModerating(true);
    try {
      await moderateDeleteComment(comment.id);
    } finally {
      setModerating(false);
    }
  };

  return (
    <motion.article
      layout
      initial={{opacity: 0, y: 10}}
      animate={{opacity: 1, y: 0}}
      exit={{opacity: 0, y: -8}}
      transition={{duration: 0.22}}
      data-testid={`comment-card-${comment.id}`}
      className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-lg"
          >
            {comment.emoji}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="truncate text-sm font-bold text-[var(--theme-primary)]">
                {getDisplayAuthor(comment.nickname, lang)}
              </span>
              {comment.isOwn && (
                <span className="rounded bg-[var(--theme-accent)]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--theme-accent)]">
                  {lang === 'bn' ? 'আপনার বার্তা' : 'You'}
                </span>
              )}
              {comment.hasPendingWrites && (
                <span className="text-[10px] font-medium text-amber-600">
                  {lang === 'bn' ? 'সিঙ্ক হচ্ছে...' : 'Syncing...'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--theme-secondary)]">
              {formatRelativeTimestamp(comment.createdAtMs, lang, nowMs)}
            </p>
          </div>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              disabled={moderating}
              onClick={() => void handleHide()}
              aria-label={lang === 'bn' ? 'মন্তব্য লুকান' : 'Hide comment'}
              className="rounded-lg border border-[var(--theme-border)] p-1.5 text-amber-700 hover:bg-amber-500/10"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={moderating}
              onClick={() => void handleDelete()}
              aria-label={lang === 'bn' ? 'মন্তব্য মুছুন' : 'Delete comment'}
              className="rounded-lg border border-[var(--theme-border)] p-1.5 text-rose-600 hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Message */}
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--theme-text)]">
        {comment.message}
      </p>

      {/* Visually Separated Mystery Identity Clue */}
      {comment.clue.trim().length > 0 && (
        <div
          data-testid={`comment-clue-${comment.id}`}
          className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/8 px-3.5 py-2.5"
        >
          <SearchCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div className="min-w-0">
            <span className="block text-[10px] font-bold tracking-wider uppercase text-amber-800">
              {lang === 'bn' ? 'নাহিয়ানের জন্য গোপন ক্লু' : 'Mystery Identity Clue'}
            </span>
            <p className="mt-0.5 whitespace-pre-wrap break-words text-xs font-medium text-[#78350F]">
              “{comment.clue}”
            </p>
          </div>
        </div>
      )}

      {/* Action Bar: Hot / Not / Reply */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!uid || reacting}
            onClick={() => void handleReaction('hot')}
            aria-pressed={userReaction === 'hot'}
            aria-label={
              lang === 'bn'
                ? `হট রিঅ্যাকশন (${comment.hotCount})`
                : `Hot reaction (${comment.hotCount})`
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all active:scale-95 disabled:opacity-50 ${
              userReaction === 'hot'
                ? 'border-orange-500/70 bg-orange-500/15 text-orange-700 shadow-xs'
                : 'border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-[var(--theme-secondary)] hover:border-orange-400 hover:text-orange-600'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'হট' : 'Hot'}</span>
            <span className="font-mono tabular-nums">{comment.hotCount}</span>
          </button>

          <button
            type="button"
            disabled={!uid || reacting}
            onClick={() => void handleReaction('not')}
            aria-pressed={userReaction === 'not'}
            aria-label={
              lang === 'bn'
                ? `নট রিঅ্যাকশন (${comment.notCount})`
                : `Not reaction (${comment.notCount})`
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all active:scale-95 disabled:opacity-50 ${
              userReaction === 'not'
                ? 'border-slate-500/70 bg-slate-500/15 text-[var(--theme-primary)] shadow-xs'
                : 'border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-[var(--theme-secondary)] hover:border-slate-400 hover:text-[var(--theme-primary)]'
            }`}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'নট' : 'Not'}</span>
            <span className="font-mono tabular-nums">{comment.notCount}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {comment.replyCount > 0 && (
            <button
              type="button"
              onClick={() => setShowReplies((v) => !v)}
              className="text-xs font-semibold text-[var(--theme-accent)] hover:underline"
            >
              {showReplies
                ? lang === 'bn'
                  ? `উত্তর লুকান (${comment.replyCount})`
                  : `Hide replies (${comment.replyCount})`
                : lang === 'bn'
                  ? `উত্তর দেখুন (${comment.replyCount})`
                  : `View replies (${comment.replyCount})`}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setShowReplyForm((v) => !v);
              setShowReplies(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--theme-primary)] transition-colors hover:border-[var(--theme-accent)]"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
            <span>{lang === 'bn' ? 'উত্তর দিন' : 'Reply'}</span>
          </button>
        </div>
      </div>

      <ReplyThread
        commentId={comment.id}
        replyCount={comment.replyCount}
        expanded={showReplies}
        showComposer={showReplyForm}
        lang={lang}
        uid={uid}
        isAdmin={isAdmin}
        defaultNickname={defaultNickname}
        onReplyPosted={() => {
          setShowReplyForm(false);
          setShowReplies(true);
        }}
      />
    </motion.article>
  );
}

interface GuestbookSectionProps {
  lang: LangCode;
  uid: string | null;
  authReady: boolean;
  authError: string | null;
  isAdmin: boolean;
}

export function GuestbookSection({
  lang,
  uid,
  authReady,
  authError,
  isAdmin,
}: GuestbookSectionProps) {
  const [comments, setComments] = useState<GuestbookComment[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [pageLimit, setPageLimit] = useState(15);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [message, setMessage] = useState('');
  const [nickname, setNickname] = useState('');
  const [clue, setClue] = useState('');
  const [emoji, setEmoji] = useState('🎂');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);

  const [activeTypersCount, setActiveTypersCount] = useState(0);
  const [onlineCount, setOnlineCount] = useState(1);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  const lastSubmitMsRef = useRef(0);
  const lastSubmitTextRef = useRef<string | null>(null);
  const lastTypingPingRef = useRef(0);
  const typingStopTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      const rem = getCooldownRemainingMs(
        lastSubmitMsRef.current,
        Date.now(),
        GUESTBOOK_LIMITS.COMMENT_COOLDOWN_MS,
      );
      setCooldownSec(rem > 0 ? Math.ceil(rem / 1000) : 0);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      setLoadingList(false);
      return;
    }

    setLoadingList(true);
    const unsub = subscribeComments(
      uid,
      pageLimit,
      (list, more) => {
        setComments(list);
        setHasMore(more);
        setListError(null);
        setLoadingList(false);
      },
      (err) => {
        setListError(err.message);
        setLoadingList(false);
      },
    );

    return unsub;
  }, [authReady, pageLimit, uid]);

  useEffect(() => {
    if (!authReady || !uid) return;
    const unsubRtdb = subscribeRtdbTypingAndPresence(
      uid,
      setActiveTypersCount,
      setOnlineCount,
    );
    return () => {
      if (typingStopTimerRef.current) {
        window.clearTimeout(typingStopTimerRef.current);
      }
      unsubRtdb();
    };
  }, [authReady, uid]);

  const handleMessageInput = (nextValue: string) => {
    setMessage(nextValue);
    if (!uid) return;

    if (nextValue.trim().length === 0) {
      if (typingStopTimerRef.current) window.clearTimeout(typingStopTimerRef.current);
      void clearTypingStatus(uid);
      return;
    }

    const now = Date.now();
    if (now - lastTypingPingRef.current > 2000) {
      lastTypingPingRef.current = now;
      void publishTypingStatus(uid, 'comment');
    }

    if (typingStopTimerRef.current) window.clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = window.setTimeout(() => {
      void clearTypingStatus(uid);
    }, 2500);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!uid || submitting) return;

    if (!isOnline) {
      setSubmitError(
        lang === 'bn'
          ? 'আপনার ইন্টারনেট সংযোগ নেই। অনলাইনে এসে আবার চেষ্টা করুন।'
          : 'You appear to be offline. Reconnect to post your birthday wish.',
      );
      return;
    }

    const now = Date.now();
    const remMs = getCooldownRemainingMs(
      lastSubmitMsRef.current,
      now,
      GUESTBOOK_LIMITS.COMMENT_COOLDOWN_MS,
    );
    if (remMs > 0) {
      const secs = Math.ceil(remMs / 1000);
      setCooldownSec(secs);
      setSubmitError(
        lang === 'bn'
          ? `অনুগ্রহ করে ${secs} সেকেন্ড পর আবার শুভেচ্ছা লিখুন।`
          : `Please wait ${secs}s before posting another message.`,
      );
      return;
    }

    if (isDuplicateSubmission(message, lastSubmitTextRef.current, lastSubmitMsRef.current, now)) {
      setSubmitError(
        lang === 'bn'
          ? 'একই শুভেচ্ছা বারবার পাঠানো যাবে না।'
          : 'Duplicate message detected — write something new!',
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      await createComment(uid, {
        message,
        nickname,
        clue,
        emoji,
      });

      soundEngine.playSparkleReveal();
      lastSubmitMsRef.current = Date.now();
      lastSubmitTextRef.current = message;
      setCooldownSec(Math.ceil(GUESTBOOK_LIMITS.COMMENT_COOLDOWN_MS / 1000));
      setMessage('');
      setClue('');
      setShowEmojiPicker(false);
      setSubmitSuccess(true);

      if (typingStopTimerRef.current) window.clearTimeout(typingStopTimerRef.current);
      void clearTypingStatus(uid);

      window.setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'বার্তাটি পাঠানো যায়নি। দয়া করে আবার চেষ্টা করুন।'
            : 'Failed to submit wish. Please check your connection and Firebase setup.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const typingText = formatTypingBannerText(activeTypersCount, lang);

  return (
    <section
      id="guestbook-section"
      aria-label={lang === 'bn' ? 'জন্মদিনের শুভেচ্ছা খাতা' : 'Birthday Guestbook'}
      data-testid="guestbook-section"
      className="surface-card scroll-mt-20 rounded-2xl p-5 sm:p-6"
    >
      {/* Header & Intro */}
      <div className="flex flex-col gap-3 border-b border-[var(--theme-border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--theme-primary)] text-white shadow-xs">
            <BookHeart className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--theme-primary)] sm:text-xl">
              {lang === 'bn'
                ? 'নাহিয়ানের জন্মদিনের শুভেচ্ছা খাতা'
                : "NahiaN's Birthday Guestbook"}
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--theme-secondary)] sm:text-sm">
              {lang === 'bn'
                ? 'নাহিয়ানের জন্য মনখুলে শুভেচ্ছা বা মজার বার্তা লিখুন—আর সাথে একটি গোপন ক্লু দিন যেন সে বুঝতে পারে কে লিখেছে!'
                : 'Leave a birthday wish, a roast, or a secret identity clue so NahiaN has to guess who wrote it.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            data-testid="guestbook-connection-badge"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
              isOnline && !authError && !listError
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700'
                : 'border-amber-500/35 bg-amber-500/10 text-amber-700'
            }`}
          >
            {isOnline ? (
              <Wifi className="h-3 w-3" />
            ) : (
              <WifiOff className="h-3 w-3" />
            )}
            <span className="tabular-nums">
              {isOnline
                ? lang === 'bn'
                  ? `${onlineCount} জন সক্রিয়`
                  : `${onlineCount} live`
                : lang === 'bn'
                  ? 'অফলাইন'
                  : 'Offline'}
            </span>
          </span>

          <span
            data-testid="guestbook-comment-count"
            className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2.5 py-1 text-[11px] font-bold text-[var(--theme-primary)] tabular-nums"
          >
            {lang === 'bn'
              ? `${comments.length}টি শুভেচ্ছা`
              : `${comments.length} ${comments.length === 1 ? 'Wish' : 'Wishes'}`}
          </span>
        </div>
      </div>

      {/* Live Typing Indicator */}
      <div className="mt-3 min-h-[24px]" aria-live="polite" data-testid="live-typing-indicator">
        <AnimatePresence>
          {typingText && (
            <motion.div
              initial={{opacity: 0, y: -4}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -4}}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--theme-accent)]/30 bg-[var(--theme-accent)]/10 px-3 py-1 text-xs font-medium text-[var(--theme-primary)]"
            >
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--theme-accent)]" />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--theme-accent)]"
                  style={{animationDelay: '0.15s'}}
                />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--theme-accent)]"
                  style={{animationDelay: '0.3s'}}
                />
              </span>
              <span>{typingText}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Guestbook Composer */}
      <form
        onSubmit={handleSubmit}
        data-testid="guestbook-composer"
        className="mt-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/60 p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="guestbook-nickname"
              className="block text-xs font-semibold text-[var(--theme-primary)]"
            >
              {lang === 'bn' ? 'আপনার নাম / ডাকনাম (ঐচ্ছিক)' : 'Nickname (Optional)'}
            </label>
            <input
              id="guestbook-nickname"
              type="text"
              maxLength={GUESTBOOK_LIMITS.NICKNAME_MAX}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'খালি রাখলে "অজানা বন্ধু" দেখাবে'
                  : 'Leave blank to post anonymously'
              }
              className="mt-1 w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-2 text-xs text-[var(--theme-text)] placeholder:text-[var(--theme-secondary)] focus:border-[var(--theme-accent)] focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="guestbook-clue"
              className="flex items-center gap-1.5 text-xs font-semibold text-amber-800"
            >
              <SearchCheck className="h-3.5 w-3.5 text-amber-700" />
              <span>
                {lang === 'bn'
                  ? 'পরিচয়ের গোপন ক্লু (ঐচ্ছিক)'
                  : 'Mystery Identity Clue (Optional)'}
              </span>
            </label>
            <input
              id="guestbook-clue"
              type="text"
              maxLength={GUESTBOOK_LIMITS.CLUE_MAX}
              value={clue}
              onChange={(e) => setClue(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'যেমন: আমিই সবসময় তোর খাবার চুরি করে খেতাম!'
                  : "e.g. I'm the one who always steals your snacks!"
              }
              className="mt-1 w-full rounded-xl border border-amber-500/40 bg-[var(--theme-surface)] px-3 py-2 text-xs text-[var(--theme-text)] placeholder:text-[var(--theme-secondary)] focus:border-amber-600 focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="guestbook-message"
              className="text-xs font-semibold text-[var(--theme-primary)]"
            >
              {lang === 'bn' ? 'নাহিয়ানের জন্য বার্তা *' : 'Birthday Message *'}
            </label>
            <span className="font-mono text-[11px] text-[var(--theme-secondary)] tabular-nums">
              {message.length}/{GUESTBOOK_LIMITS.COMMENT_MAX}
            </span>
          </div>

          <textarea
            id="guestbook-message"
            rows={3}
            required
            maxLength={GUESTBOOK_LIMITS.COMMENT_MAX}
            value={message}
            onChange={(e) => handleMessageInput(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'শুভ জন্মদিন নাহিয়ান! তোর সাথে কাটানো দিনগুলো কখনো ভোলার নয়...'
                : 'Happy Birthday NahiaN! Wishing you the absolute best year ahead...'
            }
            className="mt-1 w-full resize-y rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {/* Emoji Picker */}
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((v) => !v)}
              aria-expanded={showEmojiPicker}
              aria-label={lang === 'bn' ? 'ইমোজি নির্বাচন করুন' : 'Select celebratory emoji'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-2 text-xs font-semibold text-[var(--theme-primary)] transition-colors hover:border-[var(--theme-accent)]"
            >
              <span className="text-base leading-none">{emoji}</span>
              <SmilePlus className="h-3.5 w-3.5 text-[var(--theme-secondary)]" />
              <span>{lang === 'bn' ? 'ইমোজি' : 'Emoji'}</span>
            </button>

            {showEmojiPicker && (
              <div
                role="dialog"
                aria-label={lang === 'bn' ? 'ইমোজি তালিকা' : 'Emoji list'}
                className="absolute left-0 bottom-12 z-20 grid grid-cols-5 gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-2 shadow-xl w-52"
              >
                {GUESTBOOK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      soundEngine.playButtonTap();
                      setEmoji(em);
                      setShowEmojiPicker(false);
                    }}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-base transition-colors ${
                      emoji === em
                        ? 'bg-[var(--theme-primary)]/15 ring-1 ring-[var(--theme-primary)]'
                        : 'hover:bg-[var(--theme-surface-muted)]'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {submitSuccess && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{lang === 'bn' ? 'শুভেচ্ছা পোস্ট হয়েছে!' : 'Posted live!'}</span>
              </span>
            )}

            <button
              type="submit"
              disabled={!uid || submitting || message.trim().length === 0 || cooldownSec > 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--theme-primary)] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:opacity-95 active:scale-95 disabled:opacity-50 sm:text-sm"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {submitting
                  ? lang === 'bn'
                    ? 'পাঠানো হচ্ছে...'
                    : 'Sending...'
                  : cooldownSec > 0
                    ? lang === 'bn'
                      ? `${cooldownSec} সেকেন্ড অপেক্ষা...`
                      : `Wait ${cooldownSec}s`
                    : lang === 'bn'
                      ? 'শুভেচ্ছা পাঠান'
                      : 'Post Birthday Wish'}
              </span>
            </button>
          </div>
        </div>

        {(submitError || authError || listError) && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {submitError ||
                (lang === 'bn'
                  ? 'Firebase Anonymous Auth অথবা Firestore Rules কনফিগার করা না থাকলে লাইভ ডেটা লোড হবে না।'
                  : 'Unable to reach Firebase right now. Please check Anonymous Auth & security rules.')}
            </span>
          </div>
        )}
      </form>

      {/* Comments Feed */}
      <div className="mt-5 space-y-3" data-testid="guestbook-comments-list">
        {loadingList ? (
          <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/50 p-6 text-center text-xs text-[var(--theme-secondary)]">
            {lang === 'bn' ? 'শুভেচ্ছা খাতা লোড হচ্ছে...' : 'Loading live birthday wishes...'}
          </div>
        ) : comments.length === 0 ? (
          <div
            data-testid="guestbook-empty-state"
            className="rounded-xl border border-dashed border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/40 p-7 text-center"
          >
            <p className="text-sm font-semibold text-[var(--theme-primary)]">
              {lang === 'bn'
                ? 'এখনো কোনো শুভেচ্ছা লেখা হয়নি!'
                : 'No birthday wishes yet — be the first!'}
            </p>
            <p className="mt-1 text-xs text-[var(--theme-secondary)]">
              {lang === 'bn'
                ? 'উপরের ফর্মে নাহিয়ানের জন্য প্রথম শুভেচ্ছা আর একটি মজার গোপন ক্লু লিখুন।'
                : 'Write the very first birthday message and drop a secret clue for NahiaN above.'}
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {comments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                lang={lang}
                uid={uid}
                isAdmin={isAdmin}
                nowMs={nowMs}
                defaultNickname={nickname}
              />
            ))}
          </AnimatePresence>
        )}

        {hasMore && (
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setPageLimit((n) => n + 15)}
              className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-4 py-2 text-xs font-semibold text-[var(--theme-primary)] transition-colors hover:border-[var(--theme-accent)]"
            >
              {lang === 'bn' ? 'আরও শুভেচ্ছা দেখুন' : 'Load More Wishes'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
