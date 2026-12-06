# HUST Nihongo — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` contains `email` and personal study stats; only the authenticated owner (`request.auth.uid == userId`) or a verified admin (`isAdmin()`) may `get` or `update` it. Blanket `list` is restricted to `isAdmin()`.
2. **No Self-Privilege Escalation**: On `/users/{userId}` creation, non-admin users MUST set `role == 'learner'` and `accountStatus == 'active'`. On update, non-admin users CANNOT modify `role`, `accountStatus`, `uid`, `email`, or `createdAt`.
3. **Subcollection Master Gate**: Every subcollection under `/users/{userId}/...` verifies parent user ownership (`request.auth.uid == userId`) and that the parent `/users/{userId}` document exists and is not suspended (`accountStatus == 'active'`).
4. **Immutable Ledgers**: `/users/{userId}/learningHistory/{entryId}` and `/auditLogs/{logId}` are append-only; updates and deletes are denied to preserve study & audit integrity.
5. **Admin Content Workflow**: `/curriculumItems/{itemId}` only exposes `workflowStatus == 'published'` documents to regular authenticated learners; Draft/In Review/Approved/Archived records and all writes are restricted strictly to `isAdmin()`.
6. **Temporal Integrity**: `createdAt == request.time` on creation and `updatedAt == request.time` on updates; `createdAt` is immutable after create.
7. **Volumetric & ID Bounds**: All path IDs match `^[a-zA-Z0-9_\-]+$` with length <= 128; all strings have strict `size()` ceilings matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Admin Escalation on Create**: Learner creates `/users/{uid}` with `{ role: "admin" }`.
2. **Role Mutation on Update**: Learner updates `/users/{uid}` changing `role` from `"learner"` to `"admin"`.
3. **Shadow Field Injection**: Learner updates `/users/{uid}` adding ghost field `{ isSuperUser: true }`.
4. **Cross-User PII Read**: Learner A calls `get('/users/learnerB')`.
5. **Unverified Admin Email Spoof**: Request with `email == 'cuonghk1108@gmail.com'` and `email_verified == false` attempts admin write to `/curriculumItems/item1`.
6. **Negative Coin / Excessive XP Tampering**: Learner updates `/users/{uid}` setting `coins: -50` or jumping `xp` by `+100000` in one write.
7. **ID Poisoning**: Creating `/users/{uid}/srsItems/../../../etc` or a 200-char document ID.
8. **Learning History Forgery**: Learner attempts `update` or `delete` on `/users/{uid}/learningHistory/{entryId}`.
9. **Draft Curriculum Leak**: Regular learner attempts `get` on `/curriculumItems/{id}` where `workflowStatus == 'draft'`.
10. **Non-Admin CMS Write**: Regular learner attempts `create` or `update` on `/curriculumItems/{id}` or `/rewardConfigs/{id}`.
11. **Backdated Timestamp Injection**: Creating a document with client-chosen `createdAt` != `request.time`.
12. **Audit Log Tampering**: Even an admin attempts `update` or `delete` on `/auditLogs/{logId}`.
