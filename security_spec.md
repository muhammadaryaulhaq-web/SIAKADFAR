# Security Specification — SIAKAD FAR

## 1. Data Invariants
1. Default-deny catch-all at the root of `/databases/{database}/documents`.
2. Every user profile (`/users/{userId}`) and workspace document (`/users/{userId}/workspace/{docId}`) is readable and writable ONLY by its owning authenticated user (`request.auth.uid == userId`) or a verified admin (`isAdmin()`).
3. Users cannot self-assign `role: "admin"` during profile creation or escalate their `role` during profile updates.
4. Public campus announcements (`/announcements/{announcementId}`) contain zero PII, are readable by visitors, and writable only by verified admins (`isAdmin()`).
5. PMB applications (`/pmbApplications`), advising messages (`/advisingMessages`), and thesis proposals (`/thesisProposals`) require `ownerId == request.auth.uid` on creation, forbid changing `ownerId` or `createdAt`, validate exact allowed keys and string sizes, and strictly restrict list queries via `resource.data.ownerId == request.auth.uid || isAdmin()`.
6. Every write requires `request.auth != null && request.auth.token.email_verified == true`.
7. Timestamps (`createdAt`, `updatedAt`) are verified against `request.time`.

## 2. The Dirty Dozen Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated write to `/announcements/hack1`
2. Non-admin creating `/admins/{attackerUid}`
3. Non-admin setting `role: "admin"` in `/users/{uid}` on create
4. User updating `/users/{uid}` with shadow field `{ isVerified: true }`
5. User reading another user's private profile `/users/{victimUid}`
6. User writing `/users/{victimUid}/workspace/krs`
7. Injecting an invalid 500-char document ID into `/pmbApplications/{longBadId}`
8. Creating `/pmbApplications/app1` with spoofed `ownerId: "victimUid"`
9. Creating `/pmbApplications/app2` with forged `createdAt` timestamp from client clock
10. Updating `/pmbApplications/app1` with arbitrary `status: "SuperAdminApproved"`
11. Listing `/thesisProposals` without ownership filter as non-admin
12. Creating `/advisingMessages/msg1` with 2000-character body exceeding maxLength (800)
