# Security Specification — Nahian Birthday Interactive System

## 1. Data Invariants
1. Every Firestore & Realtime Database read/write requires `request.auth != null` (Anonymous Auth or Owner Auth).
2. Internal `uid` values are never displayed in the UI (`nickname` falls back to "Anonymous Friend" / "অজানা বন্ধু").
3. A `Comment` (`comments/{commentId}`) must have a non-empty `message` (`1..500` chars), `nickname` (`0..30` chars), `clue` (`0..150` chars), `emoji` (`0..12` chars), `status: "visible"`, `hotCount: 0`, `notCount: 0`, `replyCount: 0`, and `createdAt == request.time`.
4. Ordinary visitors cannot edit or delete existing comments or replies, and cannot set `status: "hidden"`.
5. A `Reply` (`comments/{commentId}/replies/{replyId}`) cannot exist without an existing visible parent `Comment` and an atomic `+1` increment of the parent's `replyCount`.
6. Each `Hot`/`Not` reaction vote (`reactions/{uid}`) is keyed by `request.auth.uid`, prevents listing other visitors' UIDs (`allow list: if false`), and can only change parent `hotCount`/`notCount` by `±1` inside an atomic transaction matching `existsAfter`/`getAfter`.
7. Website ratings (`ratings/{uid}`) are restricted to integers `1..5`, keyed by `request.auth.uid`, and update `stats/ratings` atomically within valid distribution bounds (`counts['1']..counts['5'] == totalCount`).
8. Rate-limiting doc `visitorCooldowns/{uid}` enforces at least 5 seconds between comments and 3 seconds between replies on the server.
9. RTDB paths `typing/guestbook/$uid` and `presence/online/$uid` are writable exclusively by `$uid == auth.uid`.

## 2. Adversarial "Dirty Dozen" Payloads (All Rejected by Rules)
1. **Unauthenticated Write**: `comments/c1` create with `request.auth == null` -> `PERMISSION_DENIED`.
2. **UID Spoofing**: `comments/c1` create with `{ uid: "other-user", ... }` != `request.auth.uid` -> `PERMISSION_DENIED`.
3. **Oversized Comment (DoW / Resource Poisoning)**: `comments/c1` create with 501-char `message` -> `PERMISSION_DENIED`.
4. **Oversized Clue / Nickname**: `comments/c1` create with 151-char `clue` or 31-char `nickname` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field**: `comments/c1` create with `{ ..., isVerified: true }` -> `PERMISSION_DENIED` (`hasOnly` check).
6. **Pre-inflated Counters**: `comments/c1` create with `hotCount: 999` or `status: "hidden"` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: `comments/c1` create with client-backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
8. **Unauthorized Edit / Delete**: Visitor `uidB` updates `message` or deletes `comments/c1` created by `uidA` -> `PERMISSION_DENIED`.
9. **Double Voting / Counter Inflation**: `uidA` updates `comments/c1` `hotCount: +10` without matching single `reactions/{uidA}` doc -> `PERMISSION_DENIED`.
10. **Out-of-Range Website Rating**: `ratings/{uidA}` write with `{ rating: 6 }` or `{ rating: 0 }` -> `PERMISSION_DENIED`.
11. **Privilege Escalation**: Visitor attempts to write `admins/{uidA}` (`{ role: "owner" }`) -> `PERMISSION_DENIED`.
12. **Cross-User RTDB Typing Spoof**: `uidA` attempts to write `typing/guestbook/{uidB}` -> `PERMISSION_DENIED`.

## 3. Security Limitation Note (Anonymous Client-Only Spark Plan)
Without Firebase App Check + Blaze Cloud Functions, a determined abuser scripting outside the browser could generate fresh Anonymous Auth UIDs to bypass per-UID cooldowns (`visitorCooldowns/{uid}`). Enabling **Firebase App Check** (reCAPTCHA v3 / Enterprise) on Spark free tier in Firebase Console is recommended if public bot abuse occurs.
