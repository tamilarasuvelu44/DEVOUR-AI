# DEVOUR AI Security Specification

## 1. Data Invariants
1. Every document in `users/{userId}` can only be read or mutated by the matching verified user (`request.auth.uid == userId && email_verified == true`) or verified admin. Self-assignment of elevated roles is blocked (`role == 'user'`).
2. Every `conversations/{conversationId}`, `memories/{memoryId}`, `assistants/{assistantId}`, `savedItems/{itemId}`, and `usageLogs/{logId}` document belongs to exactly one `ownerId` matching `request.auth.uid`.
3. Every `conversations/{conversationId}/messages/{messageId}` write verifies parent conversation existence and ownership via `get()` (Master Gate).
4. `ownerId` and `createdAt` are immutable across updates. All `create` timestamps and `update` `updatedAt` fields must equal `request.time`.
5. `usageLogs` are append-only by the owner (no updates, no deletes by regular users).
6. All `allow list` queries evaluate `resource.data.ownerId == request.auth.uid` (or `isAdmin()`) directly in the rule.
7. All document IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` characters. All strings and lists carry explicit upper bounds.

## 2. The Dirty Dozen Adversarial Payloads
1. **Role Escalation (Create)**: `POST /users/u1` with `{ ..., role: "admin" }` -> DENIED (`role == 'user'`).
2. **Shadow Field Injection**: `POST /conversations/c1` with `{ ..., isPremium: true }` -> DENIED (`keys().hasOnly(...)`).
3. **Owner Spoofing**: `POST /memories/m1` with `{ ownerId: "victimUid", ... }` -> DENIED (`ownerId == request.auth.uid`).
4. **Cross-User PII Read**: `GET /users/victimUid` as `attackerUid` -> DENIED.
5. **Unverified Admin Email Spoof**: Request with `token.email == "tamilarasuvelu44@gmail.com"` and `email_verified == false` -> DENIED.
6. **ID Poisoning**: `PUT /conversations/<1500 char string>` -> DENIED (`isValidId`).
7. **Timestamp Forgery**: `POST /savedItems/s1` with client-chosen `createdAt: "2020-01-01"` -> DENIED (`createdAt == request.time`).
8. **Immutable Owner Swap**: `PATCH /assistants/a1` changing `ownerId` -> DENIED (`affectedKeys().hasOnly(...)` + immutability check).
9. **Orphaned Message Write**: `POST /conversations/nonexistent/messages/m1` -> DENIED (Master Gate `exists()`/`get()`).
10. **Value Poisoning on Update**: `PATCH /conversations/c1` setting `title: 12345` or 500-char string -> DENIED (`isValidConversation(incoming())`).
11. **Unbounded List Spray**: `POST /savedItems/s2` with `tags` array of 50 strings -> DENIED (`tags.size() <= 8`).
12. **Usage Log Tampering**: `PATCH /usageLogs/l1` modifying `outputTokens: 0` -> DENIED (`allow update: if false`).
