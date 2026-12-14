import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextRatingStats,
  computeReactionTransition,
  countActiveTypers,
  formatRelativeTimestamp,
  formatTypingBannerText,
  getCooldownRemainingMs,
  getDisplayAuthor,
  GUESTBOOK_LIMITS,
  isDuplicateSubmission,
  validateCommentInput,
  validateReplyInput,
} from './guestbookEngine';

test('validateCommentInput enforces message presence and strict field bounds', () => {
  const empty = validateCommentInput({message: '   ', nickname: '', clue: '', emoji: ''});
  assert.equal(empty.ok, false);
  assert.equal(empty.errorKey, 'empty_message');

  const overMsg = validateCommentInput({
    message: 'a'.repeat(GUESTBOOK_LIMITS.COMMENT_MAX + 1),
    nickname: 'Friend',
    clue: '',
    emoji: '🎂',
  });
  assert.equal(overMsg.ok, false);
  assert.equal(overMsg.errorKey, 'message_too_long');

  const overClue = validateCommentInput({
    message: 'Happy Birthday!',
    nickname: 'Friend',
    clue: 'b'.repeat(GUESTBOOK_LIMITS.CLUE_MAX + 1),
    emoji: '🎂',
  });
  assert.equal(overClue.ok, false);
  assert.equal(overClue.errorKey, 'clue_too_long');

  const valid = validateCommentInput({
    message: '  Happy birthday Nahian!  ',
    nickname: '  ',
    clue: '  I always steal your snacks! ',
    emoji: '🎉',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.cleaned.message, 'Happy birthday Nahian!');
  assert.equal(valid.cleaned.nickname, '');
  assert.equal(valid.cleaned.clue, 'I always steal your snacks!');
  assert.equal(valid.cleaned.emoji, '🎉');
});

test('validateReplyInput enforces reply length and trims safely', () => {
  const tooLong = validateReplyInput({
    message: 'x'.repeat(GUESTBOOK_LIMITS.REPLY_MAX + 1),
    nickname: 'Buddy',
    emoji: '💬',
  });
  assert.equal(tooLong.ok, false);
  assert.equal(tooLong.errorKey, 'message_too_long');

  const valid = validateReplyInput({
    message: '  Haha true! ',
    nickname: 'Rafi',
    emoji: '🔥',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.cleaned.message, 'Haha true!');
  assert.equal(valid.cleaned.nickname, 'Rafi');
});

test('computeReactionTransition supports toggle, switch, and removal accurately', () => {
  const addHot = computeReactionTransition(null, 'hot', 2, 1);
  assert.equal(addHot.nextReaction, 'hot');
  assert.equal(addHot.nextHot, 3);
  assert.equal(addHot.nextNot, 1);

  const switchToNot = computeReactionTransition('hot', 'not', 3, 1);
  assert.equal(switchToNot.nextReaction, 'not');
  assert.equal(switchToNot.nextHot, 2);
  assert.equal(switchToNot.nextNot, 2);

  const removeNot = computeReactionTransition('not', 'not', 2, 2);
  assert.equal(removeNot.nextReaction, null);
  assert.equal(removeNot.nextHot, 2);
  assert.equal(removeNot.nextNot, 1);
});

test('computeNextRatingStats handles first vote, additional votes, and vote updates', () => {
  const first = computeNextRatingStats(null, null, 5);
  assert.equal(first.totalCount, 1);
  assert.equal(first.sumRatings, 5);
  assert.equal(first.average, 5);
  assert.equal(first.counts['5'], 1);

  const second = computeNextRatingStats(first, null, 3);
  assert.equal(second.totalCount, 2);
  assert.equal(second.sumRatings, 8);
  assert.equal(second.average, 4);
  assert.equal(second.counts['3'], 1);

  const changed = computeNextRatingStats(second, 5, 4);
  assert.equal(changed.totalCount, 2);
  assert.equal(changed.sumRatings, 7);
  assert.equal(changed.average, 3.5);
  assert.equal(changed.counts['5'], 0);
  assert.equal(changed.counts['4'], 1);
});

test('countActiveTypers excludes self and stale typing entries', () => {
  const now = 100000;
  const records = {
    selfUid: {isTyping: true, updatedAt: now - 1000},
    otherLive1: {isTyping: true, updatedAt: now - 2000},
    otherLive2: {isTyping: true, updatedAt: now - 3000},
    otherStopped: {isTyping: false, updatedAt: now - 500},
    otherStale: {isTyping: true, updatedAt: now - 25000},
  };
  assert.equal(countActiveTypers(records, 'selfUid', now, 12000), 2);
  assert.equal(formatTypingBannerText(2, 'en'), '2 people are typing...');
  assert.equal(formatTypingBannerText(1, 'bn'), 'কেউ একজন নাহিয়ানের জন্য মেসেজ লিখছেন...');
  assert.equal(formatTypingBannerText(0, 'en'), '');
});

test('cooldown, duplicate guard, display author, and relative timestamp work cleanly', () => {
  assert.equal(getCooldownRemainingMs(10000, 13000, 8000), 5000);
  assert.equal(getCooldownRemainingMs(10000, 20000, 8000), 0);

  assert.equal(isDuplicateSubmission('Hello!', '  hello! ', 10000, 15000, 25000), true);
  assert.equal(isDuplicateSubmission('Hello!', 'Different', 10000, 15000, 25000), false);

  assert.equal(getDisplayAuthor('', 'bn'), 'অজানা বন্ধু');
  assert.equal(getDisplayAuthor('', 'en'), 'Anonymous Friend');
  assert.equal(getDisplayAuthor('Sunny', 'en'), 'Sunny');

  assert.equal(formatRelativeTimestamp(95000, 'en', 100000), 'Just now');
  assert.equal(formatRelativeTimestamp(10000, 'en', 210000), '3m ago');
});
