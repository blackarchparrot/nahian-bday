import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import {
  onDisconnect,
  onValue,
  ref,
  remove,
  serverTimestamp as rtdbServerTimestamp,
  set,
} from 'firebase/database';
import {db, handleFirestoreError, OperationType, rtdb} from '../config/firebase';
import {
  computeNextRatingStats,
  computeReactionTransition,
  countActiveTypers,
  GUESTBOOK_LIMITS,
  RatingCounts,
  RatingSummary,
  ReactionType,
  validateCommentInput,
  validateReplyInput,
} from '../utils/guestbookEngine';

export interface GuestbookComment {
  id: string;
  isOwn: boolean;
  nickname: string;
  message: string;
  clue: string;
  emoji: string;
  createdAtMs: number | null;
  hasPendingWrites: boolean;
  status: 'visible' | 'hidden';
  hotCount: number;
  notCount: number;
  replyCount: number;
}

export interface GuestbookReply {
  id: string;
  isOwn: boolean;
  nickname: string;
  message: string;
  emoji: string;
  createdAtMs: number | null;
  hasPendingWrites: boolean;
  status: 'visible' | 'hidden';
  hotCount: number;
  notCount: number;
}

function toMillis(value: unknown): number | null {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (value && typeof value === 'object' && 'toMillis' in value && typeof (value as Timestamp).toMillis === 'function') {
    return (value as Timestamp).toMillis();
  }
  return null;
}

function mapCommentSnapshot(
  snap: QuerySnapshot<DocumentData>,
  currentUid: string,
): GuestbookComment[] {
  return snap.docs
    .map((docSnap) => {
      const data = docSnap.data();
      const createdAtMs = toMillis(data.createdAt);
      return {
        id: docSnap.id,
        isOwn: data.uid === currentUid,
        nickname: typeof data.nickname === 'string' ? data.nickname : '',
        message: typeof data.message === 'string' ? data.message : '',
        clue: typeof data.clue === 'string' ? data.clue : '',
        emoji: typeof data.emoji === 'string' && data.emoji ? data.emoji : '🎂',
        createdAtMs,
        hasPendingWrites: docSnap.metadata.hasPendingWrites,
        status: data.status === 'hidden' ? ('hidden' as const) : ('visible' as const),
        hotCount: typeof data.hotCount === 'number' ? data.hotCount : 0,
        notCount: typeof data.notCount === 'number' ? data.notCount : 0,
        replyCount: typeof data.replyCount === 'number' ? data.replyCount : 0,
      };
    })
    .sort((a, b) => {
      const timeA = a.createdAtMs ?? Number.MAX_SAFE_INTEGER;
      const timeB = b.createdAtMs ?? Number.MAX_SAFE_INTEGER;
      return timeB - timeA;
    });
}

function mapReplySnapshot(
  snap: QuerySnapshot<DocumentData>,
  currentUid: string,
): GuestbookReply[] {
  return snap.docs
    .map((docSnap) => {
      const data = docSnap.data();
      const createdAtMs = toMillis(data.createdAt);
      return {
        id: docSnap.id,
        isOwn: data.uid === currentUid,
        nickname: typeof data.nickname === 'string' ? data.nickname : '',
        message: typeof data.message === 'string' ? data.message : '',
        emoji: typeof data.emoji === 'string' && data.emoji ? data.emoji : '💬',
        createdAtMs,
        hasPendingWrites: docSnap.metadata.hasPendingWrites,
        status: data.status === 'hidden' ? ('hidden' as const) : ('visible' as const),
        hotCount: typeof data.hotCount === 'number' ? data.hotCount : 0,
        notCount: typeof data.notCount === 'number' ? data.notCount : 0,
      };
    })
    .sort((a, b) => {
      const timeA = a.createdAtMs ?? Number.MAX_SAFE_INTEGER;
      const timeB = b.createdAtMs ?? Number.MAX_SAFE_INTEGER;
      return timeA - timeB;
    });
}

export function subscribeComments(
  currentUid: string,
  pageLimit: number,
  onData: (comments: GuestbookComment[], hasMore: boolean) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'comments';
  let activeUnsub: (() => void) | null = null;
  let disposed = false;

  const startListener = (useFallbackQuery: boolean) => {
    if (disposed) return;
    const baseCol = collection(db, path);
    const q = useFallbackQuery
      ? query(baseCol, where('status', '==', 'visible'), limit(pageLimit + 1))
      : query(baseCol, where('status', '==', 'visible'), orderBy('createdAt', 'desc'), limit(pageLimit + 1));

    activeUnsub = onSnapshot(
      q,
      (snap) => {
        const mapped = mapCommentSnapshot(snap, currentUid);
        const hasMore = mapped.length > pageLimit;
        onData(hasMore ? mapped.slice(0, pageLimit) : mapped, hasMore);
      },
      (error) => {
        const msg = error.message || '';
        if (!useFallbackQuery && (error.code === 'failed-precondition' || msg.includes('index'))) {
          console.warn('Firestore comments composite index not ready yet; falling back cleanly:', msg);
          activeUnsub?.();
          startListener(true);
          return;
        }
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );
  };

  startListener(false);

  return () => {
    disposed = true;
    activeUnsub?.();
  };
}

export function subscribeReplies(
  commentId: string,
  currentUid: string,
  onData: (replies: GuestbookReply[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = `comments/${commentId}/replies`;
  let activeUnsub: (() => void) | null = null;
  let disposed = false;

  const startListener = (useFallbackQuery: boolean) => {
    if (disposed) return;
    const baseCol = collection(db, 'comments', commentId, 'replies');
    const q = useFallbackQuery
      ? query(baseCol, where('status', '==', 'visible'), limit(30))
      : query(baseCol, where('status', '==', 'visible'), orderBy('createdAt', 'asc'), limit(30));

    activeUnsub = onSnapshot(
      q,
      (snap) => {
        onData(mapReplySnapshot(snap, currentUid));
      },
      (error) => {
        const msg = error.message || '';
        if (!useFallbackQuery && (error.code === 'failed-precondition' || msg.includes('index'))) {
          activeUnsub?.();
          startListener(true);
          return;
        }
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );
  };

  startListener(false);

  return () => {
    disposed = true;
    activeUnsub?.();
  };
}

export function subscribeUserReaction(
  pathSegments:
    | {kind: 'comment'; commentId: string; uid: string}
    | {kind: 'reply'; commentId: string; replyId: string; uid: string},
  onData: (reaction: ReactionType | null) => void,
): () => void {
  const docRef =
    pathSegments.kind === 'comment'
      ? doc(db, 'comments', pathSegments.commentId, 'reactions', pathSegments.uid)
      : doc(
          db,
          'comments',
          pathSegments.commentId,
          'replies',
          pathSegments.replyId,
          'reactions',
          pathSegments.uid,
        );

  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const t = snap.data().type;
      onData(t === 'hot' || t === 'not' ? t : null);
    },
    (error) => {
      console.error('Reaction listener error:', error.message);
    },
  );
}

export async function createComment(
  uid: string,
  input: {message: string; nickname: string; clue: string; emoji: string},
): Promise<string> {
  const validation = validateCommentInput(input);
  if (!validation.ok) {
    throw new Error(validation.errorKey || 'invalid_comment');
  }
  const {message, nickname, clue, emoji} = validation.cleaned;

  const commentRef = doc(collection(db, 'comments'));
  const cooldownRef = doc(db, 'visitorCooldowns', uid);

  try {
    await runTransaction(db, async (tx) => {
      const cooldownSnap = await tx.get(cooldownRef);
      const existingReplyAt = cooldownSnap.exists() ? cooldownSnap.data().lastReplyAt ?? null : null;

      tx.set(cooldownRef, {
        uid,
        lastCommentAt: serverTimestamp(),
        lastReplyAt: existingReplyAt,
      });

      tx.set(commentRef, {
        uid,
        nickname,
        message,
        clue,
        emoji,
        createdAt: serverTimestamp(),
        status: 'visible',
        hotCount: 0,
        notCount: 0,
        replyCount: 0,
      });
    });
    return commentRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `comments/${commentRef.id}`);
  }
}

export async function createReply(
  uid: string,
  commentId: string,
  input: {message: string; nickname: string; emoji: string},
): Promise<string> {
  const validation = validateReplyInput(input);
  if (!validation.ok) {
    throw new Error(validation.errorKey || 'invalid_reply');
  }
  const {message, nickname, emoji} = validation.cleaned;

  const parentRef = doc(db, 'comments', commentId);
  const replyRef = doc(collection(db, 'comments', commentId, 'replies'));
  const cooldownRef = doc(db, 'visitorCooldowns', uid);

  try {
    await runTransaction(db, async (tx) => {
      const [parentSnap, cooldownSnap] = await Promise.all([
        tx.get(parentRef),
        tx.get(cooldownRef),
      ]);

      if (!parentSnap.exists() || parentSnap.data().status !== 'visible') {
        throw new Error('Parent comment is unavailable.');
      }

      const currentReplyCount =
        typeof parentSnap.data().replyCount === 'number' ? parentSnap.data().replyCount : 0;
      const existingCommentAt = cooldownSnap.exists()
        ? cooldownSnap.data().lastCommentAt ?? null
        : null;

      tx.set(cooldownRef, {
        uid,
        lastCommentAt: existingCommentAt,
        lastReplyAt: serverTimestamp(),
      });

      tx.set(replyRef, {
        uid,
        nickname,
        message,
        emoji,
        createdAt: serverTimestamp(),
        status: 'visible',
        hotCount: 0,
        notCount: 0,
      });

      tx.update(parentRef, {
        replyCount: currentReplyCount + 1,
      });
    });

    return replyRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `comments/${commentId}/replies/${replyRef.id}`);
  }
}

export async function toggleTargetReaction(
  uid: string,
  clickedType: ReactionType,
  target:
    | {kind: 'comment'; commentId: string}
    | {kind: 'reply'; commentId: string; replyId: string},
): Promise<ReactionType | null> {
  const targetRef =
    target.kind === 'comment'
      ? doc(db, 'comments', target.commentId)
      : doc(db, 'comments', target.commentId, 'replies', target.replyId);

  const reactionRef =
    target.kind === 'comment'
      ? doc(db, 'comments', target.commentId, 'reactions', uid)
      : doc(db, 'comments', target.commentId, 'replies', target.replyId, 'reactions', uid);

  const path =
    target.kind === 'comment'
      ? `comments/${target.commentId}/reactions/${uid}`
      : `comments/${target.commentId}/replies/${target.replyId}/reactions/${uid}`;

  try {
    return await runTransaction(db, async (tx) => {
      const [targetSnap, reactionSnap] = await Promise.all([
        tx.get(targetRef),
        tx.get(reactionRef),
      ]);

      if (!targetSnap.exists()) {
        throw new Error('Target item does not exist.');
      }

      const data = targetSnap.data();
      const currentHot = typeof data.hotCount === 'number' ? data.hotCount : 0;
      const currentNot = typeof data.notCount === 'number' ? data.notCount : 0;
      const currentReaction: ReactionType | null = reactionSnap.exists()
        ? (reactionSnap.data().type as ReactionType)
        : null;

      const transition = computeReactionTransition(
        currentReaction,
        clickedType,
        currentHot,
        currentNot,
      );

      if (transition.nextReaction === null) {
        tx.delete(reactionRef);
      } else {
        tx.set(reactionRef, {
          uid,
          type: transition.nextReaction,
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(targetRef, {
        hotCount: transition.nextHot,
        notCount: transition.nextNot,
      });

      return transition.nextReaction;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeWebsiteRatings(
  uid: string,
  onData: (state: {summary: RatingSummary; userRating: number | null}) => void,
  onError: (err: Error) => void,
): () => void {
  const emptyCounts: RatingCounts = {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0};
  let latestSummary: RatingSummary = {
    totalCount: 0,
    sumRatings: 0,
    average: 0,
    counts: emptyCounts,
  };
  let latestUserRating: number | null = null;

  const emit = () => {
    onData({summary: latestSummary, userRating: latestUserRating});
  };

  const unsubStats = onSnapshot(
    doc(db, 'stats', 'ratings'),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        const totalCount = typeof d.totalCount === 'number' ? d.totalCount : 0;
        const sumRatings = typeof d.sumRatings === 'number' ? d.sumRatings : 0;
        const rawCounts = (d.counts as Record<string, unknown>) || {};
        const counts: RatingCounts = {
          '1': typeof rawCounts['1'] === 'number' ? rawCounts['1'] : 0,
          '2': typeof rawCounts['2'] === 'number' ? rawCounts['2'] : 0,
          '3': typeof rawCounts['3'] === 'number' ? rawCounts['3'] : 0,
          '4': typeof rawCounts['4'] === 'number' ? rawCounts['4'] : 0,
          '5': typeof rawCounts['5'] === 'number' ? rawCounts['5'] : 0,
        };
        latestSummary = {
          totalCount,
          sumRatings,
          average: totalCount > 0 ? Number((sumRatings / totalCount).toFixed(2)) : 0,
          counts,
        };
      } else {
        latestSummary = {
          totalCount: 0,
          sumRatings: 0,
          average: 0,
          counts: {'1': 0, '2': 0, '3': 0, '4': 0, '5': 0},
        };
      }
      emit();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, 'stats/ratings');
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );

  const unsubUser = onSnapshot(
    doc(db, 'ratings', uid),
    (snap) => {
      if (snap.exists() && typeof snap.data().rating === 'number') {
        latestUserRating = snap.data().rating;
      } else {
        latestUserRating = null;
      }
      emit();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `ratings/${uid}`);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );

  return () => {
    unsubStats();
    unsubUser();
  };
}

export async function submitWebsiteRating(uid: string, rating: number): Promise<void> {
  const safeRating = Math.max(1, Math.min(5, Math.round(rating)));
  const userRatingRef = doc(db, 'ratings', uid);
  const statsRef = doc(db, 'stats', 'ratings');

  try {
    await runTransaction(db, async (tx) => {
      const [userSnap, statsSnap] = await Promise.all([
        tx.get(userRatingRef),
        tx.get(statsRef),
      ]);

      const previousUserRating =
        userSnap.exists() && typeof userSnap.data().rating === 'number'
          ? userSnap.data().rating
          : null;

      if (previousUserRating === safeRating) {
        return;
      }

      const currentStats = statsSnap.exists()
        ? {
            totalCount: Number(statsSnap.data().totalCount || 0),
            sumRatings: Number(statsSnap.data().sumRatings || 0),
            counts: {
              '1': Number(statsSnap.data().counts?.['1'] || 0),
              '2': Number(statsSnap.data().counts?.['2'] || 0),
              '3': Number(statsSnap.data().counts?.['3'] || 0),
              '4': Number(statsSnap.data().counts?.['4'] || 0),
              '5': Number(statsSnap.data().counts?.['5'] || 0),
            },
          }
        : null;

      const nextStats = computeNextRatingStats(currentStats, previousUserRating, safeRating);

      tx.set(userRatingRef, {
        uid,
        rating: safeRating,
        updatedAt: serverTimestamp(),
      });

      tx.set(statsRef, {
        totalCount: nextStats.totalCount,
        sumRatings: nextStats.sumRatings,
        counts: nextStats.counts,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `ratings/${uid}`);
  }
}

export async function checkIsOwnerAdmin(uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists() && snap.data()?.role === 'owner';
  } catch {
    return false;
  }
}

export async function moderateHideComment(commentId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'comments', commentId), {status: 'hidden'});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `comments/${commentId}`);
  }
}

export async function moderateDeleteComment(commentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `comments/${commentId}`);
  }
}

export async function moderateDeleteReply(commentId: string, replyId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'comments', commentId, 'replies', replyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `comments/${commentId}/replies/${replyId}`);
  }
}

// ==========================================
// Firebase Realtime Database: Typing & Presence
// ==========================================

export function subscribeRtdbTypingAndPresence(
  selfUid: string,
  onTypingChange: (activeTypersCount: number) => void,
  onPresenceChange: (onlineCount: number) => void,
): () => void {
  const typingColRef = ref(rtdb, 'typing/guestbook');
  const presenceColRef = ref(rtdb, 'presence/online');
  const selfTypingRef = ref(rtdb, `typing/guestbook/${selfUid}`);
  const selfPresenceRef = ref(rtdb, `presence/online/${selfUid}`);

  let latestTypingRecords: Record<string, {isTyping?: boolean; updatedAt?: number} | null> | null = null;

  try {
    void onDisconnect(selfTypingRef).remove();
    void onDisconnect(selfPresenceRef).remove();
    void set(selfPresenceRef, {
      active: true,
      lastSeen: rtdbServerTimestamp(),
    });
  } catch {
    // RTDB may fail gracefully if offline or rules block
  }

  const unsubTyping = onValue(
    typingColRef,
    (snap) => {
      latestTypingRecords = snap.val() as Record<string, {isTyping?: boolean; updatedAt?: number} | null> | null;
      onTypingChange(countActiveTypers(latestTypingRecords, selfUid, Date.now(), GUESTBOOK_LIMITS.TYPING_TTL_MS));
    },
    (error) => {
      console.warn('RTDB typing listener warning:', error.message);
    },
  );

  const unsubPresence = onValue(
    presenceColRef,
    (snap) => {
      const val = snap.val() as Record<string, {active?: boolean} | null> | null;
      if (!val) {
        onPresenceChange(1);
        return;
      }
      const active = Object.values(val).filter((entry) => entry?.active === true).length;
      onPresenceChange(Math.max(1, active));
    },
    () => {
      onPresenceChange(1);
    },
  );

  // Local TTL janitor only clears expired typing records visually without hitting RTDB
  const staleSweepTimer = window.setInterval(() => {
    if (latestTypingRecords) {
      onTypingChange(countActiveTypers(latestTypingRecords, selfUid, Date.now(), GUESTBOOK_LIMITS.TYPING_TTL_MS));
    }
  }, 4000);

  return () => {
    window.clearInterval(staleSweepTimer);
    unsubTyping();
    unsubPresence();
    void remove(selfTypingRef).catch(() => {});
    void remove(selfPresenceRef).catch(() => {});
  };
}

export async function publishTypingStatus(
  uid: string,
  scope: 'comment' | 'reply',
  targetId?: string,
): Promise<void> {
  const typingRef = ref(rtdb, `typing/guestbook/${uid}`);
  try {
    await onDisconnect(typingRef).remove();
    await set(typingRef, {
      isTyping: true,
      scope,
      ...(targetId ? {targetId: targetId.slice(0, 128)} : {}),
      updatedAt: rtdbServerTimestamp(),
    });
  } catch {
    // Best-effort live typing status
  }
}

export async function clearTypingStatus(uid: string): Promise<void> {
  const typingRef = ref(rtdb, `typing/guestbook/${uid}`);
  try {
    await remove(typingRef);
  } catch {
    // Best-effort cleanup
  }
}
