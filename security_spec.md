# ComicX-Manga Security Specification

## 1. Data Invariants
1. Unauthenticated visitors may only read published `content`, `chapters`, `characters`, `storyArcs`, `media`, `settings`, and `visible` `comments`. Draft/pending/archived records require Owner or Editor role.
2. PII (`email`, `spoilerFilter`, `digestEnabled`) lives strictly in `/users/{userId}/private/info` and is readable/writable only by `userId` or a verified Owner.
3. Administrative roles (`/roles/{userId}`) can only be written by the bootstrapped Owner (`mleishun@gmail.com` with `email_verified == true`) or an existing Owner document. Self-assignment of roles is forbidden.
4. Editors can create and update drafts and submit records as `pending`, but cannot publish (`published`), change Owner roles, delete others' content, or modify `/settings`.
5. Bookmarks, reading progress, and likes are strictly scoped to `request.auth.uid == resource.data.userId`.
6. Every document ID matches `^[a-zA-Z0-9_\-]+$` (<= 200 chars), every string has explicit `.size()` bounds, every array has explicit `.size()` bounds, and timestamps enforce `request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. Anonymous user creating `/content/fake` -> DENIED
2. Authenticated non-staff user publishing `/content/x` with `publicationStatus: "published"` -> DENIED
3. Authenticated user self-assigning `/roles/{ownUid}` with `role: "owner"` -> DENIED
4. Editor attempting to update `/content/x` to `publicationStatus: "published"` -> DENIED
5. Spoofed token `{ email: "mleishun@gmail.com", email_verified: false }` editing `/settings/site_config` -> DENIED
6. Non-owner reading `/users/{otherUid}/private/info` -> DENIED
7. User creating `/bookmarks/b1` with `userId: "someone_else"` -> DENIED
8. User listing `/bookmarks` without matching `userId == request.auth.uid` -> DENIED
9. Shadow field injection `{ ...validComment, isPinned: true }` -> DENIED
10. Value poisoning: 50KB `title` string on `/content/x` -> DENIED
11. ID poisoning: 500-char doc ID or spaces in `/comments/{id}` -> DENIED
12. Fake client timestamp `createdAt` not matching `request.time` -> DENIED
