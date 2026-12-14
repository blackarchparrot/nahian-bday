import {FormEvent, useEffect, useRef, useState} from 'react';
import {Flame, Send, SmilePlus, ThumbsDown, Trash2} from 'lucide-react';
import {LangCode} from '../../config/birthday.config';
import {
  clearTypingStatus,
  createReply,
  GuestbookReply,
  moderateDeleteReply,
  publishTypingStatus,
  subscribeReplies,
  subscribeUserReaction,
  toggleTargetReaction,
} from '../../services/guestbookService';
import {
  formatRelativeTimestamp,
  getCooldownRemainingMs,
  getDisplayAuthor,
  GUESTBOOK_EMOJIS,
  GUESTBOOK_LIMITS,
  isDuplicateSubmission,
  ReactionType,
} from '../../utils/guestbookEngine';
import {soundEngine} from '../../utils/soundEffects';

interface ReplyItemProps {
  commentId: string;
  reply: GuestbookReply;
  lang: LangCode;
  uid: string | null;
  isAdmin: boolean;
}

function ReplyItem({commentId, reply, lang, uid, isAdmin}: ReplyItemProps) {
  const [userReaction, setUserReaction] = useState<ReactionType | null>(null);
  const [reacting, setReacting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!uid) return;
    return subscribeUserReaction(
      {kind: 'reply', commentId, replyId: reply.id, uid},
      setUserReaction,
    );
  }, [commentId, reply.id, uid]);

  const handleReaction = async (type: ReactionType) => {
    if (!uid || reacting) return;
    soundEngine.playMeterTap();
    setReacting(true);
    try {
      await toggleTargetReaction(uid, type, {
        kind: 'reply',
        commentId,
        replyId: reply.id,
      });
    } catch {
      // Handled by Firestore error logger
    } finally {
      setReacting(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || deleting) return;
    setDeleting(true);
    try {
      await moderateDeleteReply(commentId, reply.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      data-testid={`reply-item-${reply.id}`}
      className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/60 px-3.5 py-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span aria-hidden="true" className="text-sm">
            {reply.emoji}
          </span>
          <span className="truncate text-xs font-bold text-[var(--theme-primary)]">
            {getDisplayAuthor(reply.nickname, lang)}
          </span>
          <span className="text-[10px] text-[var(--theme-secondary)]">
            · {formatRelativeTimestamp(reply.createdAtMs, lang)}
          </span>
          {reply.hasPendingWrites && (
            <span className="text-[10px] font-medium text-[var(--theme-accent)]">
              {lang === 'bn' ? '· সেভ হচ্ছে' : '· Saving'}
            </span>
          )}
        </div>

        {isAdmin && (
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleDelete()}
            aria-label={lang === 'bn' ? 'উত্তর মুছুন' : 'Delete reply'}
            className="rounded p-1 text-rose-600 hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-[var(--theme-text)]">
        {reply.message}
      </p>

      <div className="mt-2 flex items-center gap-1.5">
        <button
          type="button"
          disabled={!uid || reacting}
          onClick={() => void handleReaction('hot')}
          aria-pressed={userReaction === 'hot'}
          aria-label={
            lang === 'bn' ? `হট রিঅ্যাকশন (${reply.hotCount})` : `Hot reaction (${reply.hotCount})`
          }
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-all active:scale-95 ${
            userReaction === 'hot'
              ? 'border-orange-500/60 bg-orange-500/15 text-orange-700'
              : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-secondary)] hover:border-orange-400/60 hover:text-orange-600'
          }`}
        >
          <Flame className="h-3 w-3" />
          <span>{lang === 'bn' ? 'হট' : 'Hot'}</span>
          <span className="font-mono tabular-nums">{reply.hotCount}</span>
        </button>

        <button
          type="button"
          disabled={!uid || reacting}
          onClick={() => void handleReaction('not')}
          aria-pressed={userReaction === 'not'}
          aria-label={
            lang === 'bn' ? `নট রিঅ্যাকশন (${reply.notCount})` : `Not reaction (${reply.notCount})`
          }
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-all active:scale-95 ${
            userReaction === 'not'
              ? 'border-slate-500/60 bg-slate-500/15 text-[var(--theme-primary)]'
              : 'border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-secondary)] hover:border-slate-400 hover:text-[var(--theme-primary)]'
          }`}
        >
          <ThumbsDown className="h-3 w-3" />
          <span>{lang === 'bn' ? 'নট' : 'Not'}</span>
          <span className="font-mono tabular-nums">{reply.notCount}</span>
        </button>
      </div>
    </div>
  );
}

interface ReplyThreadProps {
  commentId: string;
  replyCount: number;
  expanded: boolean;
  showComposer: boolean;
  lang: LangCode;
  uid: string | null;
  isAdmin: boolean;
  defaultNickname: string;
  onReplyPosted: () => void;
}

export function ReplyThread({
  commentId,
  replyCount,
  expanded,
  showComposer,
  lang,
  uid,
  isAdmin,
  defaultNickname,
  onReplyPosted,
}: ReplyThreadProps) {
  const [replies, setReplies] = useState<GuestbookReply[]>([]);
  const [replyText, setReplyText] = useState('');
  const [nickname, setNickname] = useState(defaultNickname);
  const [emoji, setEmoji] = useState('💬');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lastSubmitMsRef = useRef(0);
  const lastSubmitTextRef = useRef<string | null>(null);
  const lastTypingPingRef = useRef(0);
  const typingStopTimerRef = useRef<number | null>(null);

  const shouldSubscribe = expanded || showComposer || replyCount > 0;

  useEffect(() => {
    if (!uid || !shouldSubscribe) return;
    const unsub = subscribeReplies(
      commentId,
      uid,
      (list) => setReplies(list),
      (err) => setErrorMsg(err.message),
    );
    return unsub;
  }, [commentId, shouldSubscribe, uid]);

  useEffect(() => {
    return () => {
      if (typingStopTimerRef.current) {
        window.clearTimeout(typingStopTimerRef.current);
      }
    };
  }, []);

  const handleTyping = (nextVal: string) => {
    setReplyText(nextVal);
    if (!uid) return;
    if (nextVal.trim().length === 0) {
      if (typingStopTimerRef.current) window.clearTimeout(typingStopTimerRef.current);
      void clearTypingStatus(uid);
      return;
    }

    const now = Date.now();
    if (now - lastTypingPingRef.current > 2000) {
      lastTypingPingRef.current = now;
      void publishTypingStatus(uid, 'reply', commentId);
    }
    if (typingStopTimerRef.current) window.clearTimeout(typingStopTimerRef.current);
    typingStopTimerRef.current = window.setTimeout(() => {
      void clearTypingStatus(uid);
    }, 2400);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!uid || submitting) return;

    const now = Date.now();
    const cooldownLeft = getCooldownRemainingMs(
      lastSubmitMsRef.current,
      now,
      GUESTBOOK_LIMITS.REPLY_COOLDOWN_MS,
    );
    if (cooldownLeft > 0) {
      setErrorMsg(
        lang === 'bn'
          ? `অনুগ্রহ করে ${Math.ceil(cooldownLeft / 1000)} সেকেন্ড পর আবার উত্তর দিন।`
          : `Please wait ${Math.ceil(cooldownLeft / 1000)}s before replying again.`,
      );
      return;
    }

    if (isDuplicateSubmission(replyText, lastSubmitTextRef.current, lastSubmitMsRef.current, now)) {
      setErrorMsg(
        lang === 'bn' ? 'একই উত্তর বারবার পাঠানো যাবে না।' : 'Duplicate reply detected.',
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await createReply(uid, commentId, {
        message: replyText,
        nickname,
        emoji,
      });
      soundEngine.playSparkleReveal();
      lastSubmitMsRef.current = Date.now();
      lastSubmitTextRef.current = replyText;
      setReplyText('');
      setShowEmojiPicker(false);
      if (typingStopTimerRef.current) window.clearTimeout(typingStopTimerRef.current);
      void clearTypingStatus(uid);
      onReplyPosted();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'bn'
            ? 'উত্তর পাঠানো যায়নি। আবার চেষ্টা করুন।'
            : 'Could not send reply. Please check your connection.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!shouldSubscribe) return null;

  return (
    <div className="mt-3 space-y-2.5 border-l-2 border-[var(--theme-border)] pl-3.5">
      {expanded && replies.length > 0 && (
        <div className="space-y-2">
          {replies.map((reply) => (
            <ReplyItem
              key={reply.id}
              commentId={commentId}
              reply={reply}
              lang={lang}
              uid={uid}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}

      {showComposer && (
        <form
          onSubmit={handleSubmit}
          data-testid={`reply-form-${commentId}`}
          className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/70 p-3"
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
            <input
              type="text"
              maxLength={GUESTBOOK_LIMITS.NICKNAME_MAX}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              aria-label={lang === 'bn' ? 'উত্তরের নাম (ঐচ্ছিক)' : 'Reply nickname (optional)'}
              placeholder={
                lang === 'bn' ? 'আপনার নাম (না দিলে অজানা থাকবে)' : 'Nickname (optional)'
              }
              className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-1.5 text-xs text-[var(--theme-text)] placeholder:text-[var(--theme-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
            />

            <div className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowEmojiPicker((v) => !v)}
                aria-label={lang === 'bn' ? 'ইমোজি বাছুন' : 'Pick reply emoji'}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 text-xs font-medium text-[var(--theme-primary)] hover:border-[var(--theme-accent)]"
              >
                <span>{emoji}</span>
                <SmilePlus className="h-3.5 w-3.5 text-[var(--theme-secondary)]" />
              </button>

              {showEmojiPicker && (
                <div
                  role="dialog"
                  aria-label="Emoji picker"
                  className="absolute left-0 sm:left-auto sm:right-0 bottom-10 z-20 flex flex-wrap gap-1 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-2 shadow-lg w-48"
                >
                  {['💬', ...GUESTBOOK_EMOJIS].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => {
                        setEmoji(em);
                        setShowEmojiPicker(false);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-sm hover:bg-[var(--theme-surface-muted)]"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-2">
            <textarea
              rows={2}
              required
              maxLength={GUESTBOOK_LIMITS.REPLY_MAX}
              value={replyText}
              onChange={(e) => handleTyping(e.target.value)}
              aria-label={lang === 'bn' ? 'উত্তর লিখুন' : 'Write a reply'}
              placeholder={
                lang === 'bn'
                  ? 'এখানে আপনার উত্তর লিখুন...'
                  : 'Write your reply here...'
              }
              className="w-full resize-none rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-2 text-xs text-[var(--theme-text)] placeholder:text-[var(--theme-secondary)] focus:border-[var(--theme-accent)] focus:outline-none"
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-[var(--theme-secondary)] tabular-nums">
              {replyText.length}/{GUESTBOOK_LIMITS.REPLY_MAX}
            </span>

            <button
              type="submit"
              disabled={!uid || submitting || replyText.trim().length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--theme-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
            >
              <Send className="h-3 w-3" />
              <span>
                {submitting
                  ? lang === 'bn'
                    ? 'পাঠানো হচ্ছে...'
                    : 'Sending...'
                  : lang === 'bn'
                    ? 'উত্তর পাঠান'
                    : 'Post Reply'}
              </span>
            </button>
          </div>

          {errorMsg && (
            <p role="alert" className="mt-1.5 text-[11px] font-medium text-rose-600">
              {errorMsg}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
