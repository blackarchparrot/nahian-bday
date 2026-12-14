import {LangCode} from '../config/birthday.config';

export const GUESTBOOK_LIMITS = {
  COMMENT_MAX: 500,
  REPLY_MAX: 300,
  NICKNAME_MAX: 30,
  CLUE_MAX: 150,
  EMOJI_MAX: 12,
  COMMENT_COOLDOWN_MS: 8000,
  REPLY_COOLDOWN_MS: 4000,
  TYPING_TTL_MS: 12000,
} as const;

export const GUESTBOOK_EMOJIS = [
  '🎂',
  '🎉',
  '🔥',
  '😂',
  '❤️',
  '🥳',
  '🥺',
  '👏',
  '🍲',
  '🕵️',
] as const;

export type ReactionType = 'hot' | 'not';

export interface RatingCounts {
  '1': number;
  '2': number;
  '3': number;
  '4': number;
  '5': number;
}

export interface RatingSummary {
  totalCount: number;
  sumRatings: number;
  average: number;
  counts: RatingCounts;
}

export function sanitizeField(value: string, maxLength: number): string {
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

export function validateCommentInput(input: {
  message: string;
  nickname: string;
  clue: string;
  emoji: string;
}): {
  ok: boolean;
  errorKey?: 'empty_message' | 'message_too_long' | 'nickname_too_long' | 'clue_too_long';
  cleaned: {
    message: string;
    nickname: string;
    clue: string;
    emoji: string;
  };
} {
  const rawMessage = input.message.replace(/\r\n/g, '\n').trim();
  const rawNickname = input.nickname.trim();
  const rawClue = input.clue.replace(/\r\n/g, '\n').trim();
  const rawEmoji = input.emoji.trim();

  if (rawMessage.length === 0) {
    return {
      ok: false,
      errorKey: 'empty_message',
      cleaned: {
        message: '',
        nickname: sanitizeField(rawNickname, GUESTBOOK_LIMITS.NICKNAME_MAX),
        clue: sanitizeField(rawClue, GUESTBOOK_LIMITS.CLUE_MAX),
        emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '🎂',
      },
    };
  }

  if (rawMessage.length > GUESTBOOK_LIMITS.COMMENT_MAX) {
    return {
      ok: false,
      errorKey: 'message_too_long',
      cleaned: {
        message: rawMessage.slice(0, GUESTBOOK_LIMITS.COMMENT_MAX),
        nickname: sanitizeField(rawNickname, GUESTBOOK_LIMITS.NICKNAME_MAX),
        clue: sanitizeField(rawClue, GUESTBOOK_LIMITS.CLUE_MAX),
        emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '🎂',
      },
    };
  }

  if (rawNickname.length > GUESTBOOK_LIMITS.NICKNAME_MAX) {
    return {
      ok: false,
      errorKey: 'nickname_too_long',
      cleaned: {
        message: rawMessage,
        nickname: rawNickname.slice(0, GUESTBOOK_LIMITS.NICKNAME_MAX),
        clue: sanitizeField(rawClue, GUESTBOOK_LIMITS.CLUE_MAX),
        emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '🎂',
      },
    };
  }

  if (rawClue.length > GUESTBOOK_LIMITS.CLUE_MAX) {
    return {
      ok: false,
      errorKey: 'clue_too_long',
      cleaned: {
        message: rawMessage,
        nickname: rawNickname,
        clue: rawClue.slice(0, GUESTBOOK_LIMITS.CLUE_MAX),
        emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '🎂',
      },
    };
  }

  return {
    ok: true,
    cleaned: {
      message: rawMessage,
      nickname: rawNickname,
      clue: rawClue,
      emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '🎂',
    },
  };
}

export function validateReplyInput(input: {
  message: string;
  nickname: string;
  emoji: string;
}): {
  ok: boolean;
  errorKey?: 'empty_message' | 'message_too_long' | 'nickname_too_long';
  cleaned: {
    message: string;
    nickname: string;
    emoji: string;
  };
} {
  const rawMessage = input.message.replace(/\r\n/g, '\n').trim();
  const rawNickname = input.nickname.trim();
  const rawEmoji = input.emoji.trim();

  if (rawMessage.length === 0) {
    return {
      ok: false,
      errorKey: 'empty_message',
      cleaned: {
        message: '',
        nickname: sanitizeField(rawNickname, GUESTBOOK_LIMITS.NICKNAME_MAX),
        emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '💬',
      },
    };
  }

  if (rawMessage.length > GUESTBOOK_LIMITS.REPLY_MAX) {
    return {
      ok: false,
      errorKey: 'message_too_long',
      cleaned: {
        message: rawMessage.slice(0, GUESTBOOK_LIMITS.REPLY_MAX),
        nickname: sanitizeField(rawNickname, GUESTBOOK_LIMITS.NICKNAME_MAX),
        emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '💬',
      },
    };
  }

  if (rawNickname.length > GUESTBOOK_LIMITS.NICKNAME_MAX) {
    return {
      ok: false,
      errorKey: 'nickname_too_long',
      cleaned: {
        message: rawMessage,
        nickname: rawNickname.slice(0, GUESTBOOK_LIMITS.NICKNAME_MAX),
        emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '💬',
      },
    };
  }

  return {
    ok: true,
    cleaned: {
      message: rawMessage,
      nickname: rawNickname,
      emoji: sanitizeField(rawEmoji, GUESTBOOK_LIMITS.EMOJI_MAX) || '💬',
    },
  };
}

export function isDuplicateSubmission(
  message: string,
  lastSubmittedText: string | null,
  lastSubmittedAtMs: number,
  nowMs: number,
  windowMs = 25000,
): boolean {
  if (!lastSubmittedText) return false;
  const normalizedCurrent = message.trim().toLowerCase();
  const normalizedPrev = lastSubmittedText.trim().toLowerCase();
  return normalizedCurrent.length > 0 && normalizedCurrent === normalizedPrev && nowMs - lastSubmittedAtMs < windowMs;
}

export function getCooldownRemainingMs(
  lastActionMs: number,
  nowMs: number,
  cooldownMs: number,
): number {
  if (lastActionMs <= 0) return 0;
  return Math.max(0, cooldownMs - (nowMs - lastActionMs));
}

export function computeReactionTransition(
  currentReaction: ReactionType | null,
  clickedReaction: ReactionType,
  currentHot: number,
  currentNot: number,
): {
  nextReaction: ReactionType | null;
  hotDelta: number;
  notDelta: number;
  nextHot: number;
  nextNot: number;
} {
  let nextReaction: ReactionType | null;
  let hotDelta = 0;
  let notDelta = 0;

  if (currentReaction === clickedReaction) {
    nextReaction = null;
    if (clickedReaction === 'hot') hotDelta = -1;
    else notDelta = -1;
  } else if (currentReaction === null) {
    nextReaction = clickedReaction;
    if (clickedReaction === 'hot') hotDelta = 1;
    else notDelta = 1;
  } else {
    nextReaction = clickedReaction;
    if (clickedReaction === 'hot') {
      hotDelta = 1;
      notDelta = -1;
    } else {
      hotDelta = -1;
      notDelta = 1;
    }
  }

  return {
    nextReaction,
    hotDelta,
    notDelta,
    nextHot: Math.max(0, currentHot + hotDelta),
    nextNot: Math.max(0, currentNot + notDelta),
  };
}

export function computeNextRatingStats(
  currentStats: {totalCount: number; sumRatings: number; counts: RatingCounts} | null,
  previousUserRating: number | null,
  newRating: number,
): {
  totalCount: number;
  sumRatings: number;
  counts: RatingCounts;
  average: number;
} {
  const safeNew = Math.max(1, Math.min(5, Math.round(newRating)));
  const counts: RatingCounts = currentStats
    ? {...currentStats.counts}
    : {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0};
  let totalCount = currentStats ? Math.max(0, currentStats.totalCount) : 0;
  let sumRatings = currentStats ? Math.max(0, currentStats.sumRatings) : 0;

  const newKey = String(safeNew) as keyof RatingCounts;

  if (previousUserRating !== null && previousUserRating >= 1 && previousUserRating <= 5) {
    if (previousUserRating === safeNew) {
      const avg = totalCount > 0 ? Number((sumRatings / totalCount).toFixed(2)) : 0;
      return {totalCount, sumRatings, counts, average: avg};
    }
    const oldKey = String(previousUserRating) as keyof RatingCounts;
    counts[oldKey] = Math.max(0, (counts[oldKey] ?? 0) - 1);
    counts[newKey] = (counts[newKey] ?? 0) + 1;
    sumRatings = Math.max(0, sumRatings - previousUserRating + safeNew);
  } else {
    totalCount += 1;
    sumRatings += safeNew;
    counts[newKey] = (counts[newKey] ?? 0) + 1;
  }

  const average = totalCount > 0 ? Number((sumRatings / totalCount).toFixed(2)) : 0;
  return {totalCount, sumRatings, counts, average};
}

export function formatRelativeTimestamp(timestampMs: number | null, lang: LangCode, nowMs = Date.now()): string {
  if (!timestampMs || !Number.isFinite(timestampMs)) {
    return lang === 'bn' ? 'এইমাত্র' : 'Just now';
  }
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 15) return lang === 'bn' ? 'এইমাত্র' : 'Just now';
  if (diffSec < 60) return lang === 'bn' ? `${diffSec} সেকেন্ড আগে` : `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return lang === 'bn' ? `${diffMin} মিনিট আগে` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return lang === 'bn' ? `${diffHr} ঘণ্টা আগে` : `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return lang === 'bn' ? `${diffDay} দিন আগে` : `${diffDay}d ago`;
  const date = new Date(timestampMs);
  return date.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function countActiveTypers(
  records: Record<string, {isTyping?: boolean; updatedAt?: number} | null> | null,
  selfUid: string | null,
  nowMs = Date.now(),
  ttlMs = GUESTBOOK_LIMITS.TYPING_TTL_MS,
): number {
  if (!records) return 0;
  let count = 0;
  for (const [uid, entry] of Object.entries(records)) {
    if (!entry || uid === selfUid) continue;
    if (entry.isTyping !== true) continue;
    const updatedAt = typeof entry.updatedAt === 'number' ? entry.updatedAt : 0;
    if (updatedAt > 0 && nowMs - updatedAt > ttlMs) continue;
    count += 1;
  }
  return count;
}

export function formatTypingBannerText(activeCount: number, lang: LangCode): string {
  if (activeCount <= 0) return '';
  if (activeCount === 1) {
    return lang === 'bn'
      ? 'কেউ একজন নাহিয়ানের জন্য মেসেজ লিখছেন...'
      : 'Someone is writing a birthday message...';
  }
  return lang === 'bn'
    ? `${activeCount} জন একসাথে মেসেজ লিখছেন...`
    : `${activeCount} people are typing...`;
}

export function getDisplayAuthor(nickname: string, lang: LangCode): string {
  const trimmed = nickname.trim();
  if (trimmed.length > 0) return trimmed;
  return lang === 'bn' ? 'অজানা বন্ধু' : 'Anonymous Friend';
}
