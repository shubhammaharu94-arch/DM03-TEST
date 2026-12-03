// Security Verification Suite for NumberCraft Firestore Rules
// Documents expected DENY assertions for all Dirty Dozen adversarial payloads.

export interface DirtyDozenCase {
  id: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actorUid: string;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 'DD-01-identity-spoof-profile',
    collectionPath: '/users/victim_uid',
    operation: 'create',
    actorUid: 'attacker_uid',
    emailVerified: true,
    payload: { uid: 'victim_uid', displayName: 'Attacker', targetLevel: 'Level 2', activeClassroomId: 'solo' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-02-shadow-field-profile',
    collectionPath: '/users/attacker_uid',
    operation: 'create',
    actorUid: 'attacker_uid',
    emailVerified: true,
    payload: { uid: 'attacker_uid', displayName: 'Attacker', targetLevel: 'Level 2', activeClassroomId: 'solo', isAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-03-classroom-hijack',
    collectionPath: '/classrooms/FS2026',
    operation: 'update',
    actorUid: 'attacker_uid',
    emailVerified: true,
    payload: { teacherId: 'attacker_uid' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-04-orphaned-enrollment',
    collectionPath: '/classrooms/MISSING99/enrollments/attacker_uid',
    operation: 'create',
    actorUid: 'attacker_uid',
    emailVerified: true,
    payload: { classroomId: 'MISSING99', teacherId: 'teacher_1', studentId: 'attacker_uid' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-05-teacher-spoof-enrollment',
    collectionPath: '/classrooms/FS2026/enrollments/attacker_uid',
    operation: 'create',
    actorUid: 'attacker_uid',
    emailVerified: true,
    payload: { classroomId: 'FS2026', teacherId: 'attacker_uid', studentId: 'attacker_uid' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-06-score-self-inflation',
    collectionPath: '/examAttempts/attempt_1',
    operation: 'update',
    actorUid: 'student_1',
    emailVerified: true,
    payload: { score: 98, marksEarned: 39, passed: true },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-07-unverified-email-write',
    collectionPath: '/lessonProgress/student_1_lesson_1',
    operation: 'create',
    actorUid: 'student_1',
    emailVerified: false,
    payload: { studentId: 'student_1', lessonId: 'lesson_1' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-08-timestamp-backdate',
    collectionPath: '/examAttempts/attempt_2',
    operation: 'create',
    actorUid: 'student_1',
    emailVerified: true,
    payload: { studentId: 'student_1', submittedAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-09-oversized-id',
    collectionPath: '/users/' + 'a'.repeat(200),
    operation: 'create',
    actorUid: 'a'.repeat(200),
    emailVerified: true,
    payload: { uid: 'a'.repeat(200) },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-10-blanket-list-users',
    collectionPath: '/users',
    operation: 'list',
    actorUid: 'student_1',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-11-terminal-state-bypass',
    collectionPath: '/examAttempts/attempt_reviewed',
    operation: 'update',
    actorUid: 'teacher_1',
    emailVerified: true,
    payload: { teacherNote: 'Overwriting locked review' },
    expectedOutcome: 'PERMISSION_DENIED'
  },
  {
    id: 'DD-12-note-value-poisoning',
    collectionPath: '/examAttempts/attempt_submitted',
    operation: 'update',
    actorUid: 'teacher_1',
    emailVerified: true,
    payload: { status: 'reviewed', teacherNote: 'x'.repeat(1200) },
    expectedOutcome: 'PERMISSION_DENIED'
  }
];
