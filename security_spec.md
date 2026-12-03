# Security Specification: NumberCraft Functional Skills Maths

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be created, read, or updated by the authenticated owner (`request.auth.uid == userId`) or an admin, and never stores email PII.
2. A `Classroom` document at `/classrooms/{classroomId}` must bind `teacherId == request.auth.uid` on creation and cannot transfer ownership.
3. An `Enrollment` at `/classrooms/{classroomId}/enrollments/{studentId}` cannot exist without a valid parent `Classroom`, must bind `studentId == request.auth.uid`, and must copy `teacherId` directly from the parent `Classroom`.
4. A `LessonProgress` document must bind `studentId == request.auth.uid`; if `classroomId != 'solo'`, `teacherId` must match the parent classroom's `teacherId`. Once `status == 'completed'`, updates are locked.
5. An `ExamAttempt` document must bind `studentId == request.auth.uid`, initialize with `status == 'submitted'` and empty `teacherNote`, and once `'reviewed'` by the classroom's teacher, enters a terminal locked state.
6. All `list` operations validate `resource.data` directly against `request.auth.uid` (no `get()` inside `allow list`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Profile Create**: Creating `/users/other_uid` while signed in as `attacker_uid` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Profile**: Creating `/users/attacker_uid` with extra `isAdmin: true` field -> `PERMISSION_DENIED`.
3. **Classroom Ownership Hijack**: Updating `/classrooms/FS2026` to change `teacherId` -> `PERMISSION_DENIED`.
4. **Orphaned Enrollment**: Creating `/classrooms/NONEXISTENT/enrollments/attacker_uid` -> `PERMISSION_DENIED`.
5. **Teacher ID Spoofing in Enrollment**: Creating enrollment in `FS2026` with `teacherId: 'attacker_uid'` instead of parent's `teacherId` -> `PERMISSION_DENIED`.
6. **Student Score Self-Inflation**: Student updating `examAttempts/{id}` after submission to raise `score` from `45` to `95` -> `PERMISSION_DENIED`.
7. **Unverified Email Write**: Attempting any write when `request.auth.token.email_verified == false` -> `PERMISSION_DENIED`.
8. **Timestamp Backdating**: Creating `examAttempts/{id}` with client-forged `submittedAt` not equal to `request.time` -> `PERMISSION_DENIED`.
9. **Resource Poisoning via Oversized ID**: Creating document with 500-char ID or invalid characters (`../admin`) -> `PERMISSION_DENIED`.
10. **Unauthorized Blanket List**: Listing `users` or `examAttempts` without matching `studentId` or `teacherId` -> `PERMISSION_DENIED`.
11. **Terminal State Bypass**: Teacher trying to re-edit `examAttempts/{id}` after `status == 'reviewed'` -> `PERMISSION_DENIED`.
12. **Note Value Poisoning**: Teacher updating `teacherNote` on `examAttempts/{id}` with a 2000-character string -> `PERMISSION_DENIED`.
