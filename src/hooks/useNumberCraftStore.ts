import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { LESSONS } from '../data/curriculum';
import type {
  ClassroomRecord,
  CurriculumTopic,
  EnrollmentRecord,
  ExamAttemptRecord,
  LessonProgressRecord,
  QualificationLevel,
  TopicBreakdown,
  UserProfileRecord,
} from '../types';

const LOCAL_LESSONS_KEY = 'numbercraft_local_lessons_v1';
const LOCAL_EXAMS_KEY = 'numbercraft_local_exams_v1';
const LOCAL_LEVEL_KEY = 'numbercraft_local_level_v1';

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'item';
}

function sanitizeText(raw: string, maxLen: number): string {
  return raw.trim().slice(0, maxLen);
}

function computeWeakestTopic(
  lessons: LessonProgressRecord[],
  exams: ExamAttemptRecord[]
): string {
  const buckets: Record<CurriculumTopic, number[]> = {
    Number: [],
    'Measures & Shape': [],
    'Handling Data': [],
  };
  lessons.forEach((l) => {
    if (l.masteryScore > 0) buckets[l.topic].push(l.masteryScore);
  });
  exams.forEach((e) => {
    buckets.Number.push(e.topicBreakdown.number);
    buckets['Measures & Shape'].push(e.topicBreakdown.measures);
    buckets['Handling Data'].push(e.topicBreakdown.data);
  });
  let weakest: CurriculumTopic = 'Number';
  let lowestAvg = 101;
  (Object.keys(buckets) as CurriculumTopic[]).forEach((topic) => {
    const arr = buckets[topic];
    if (arr.length > 0) {
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      if (avg < lowestAvg) {
        lowestAvg = avg;
        weakest = topic;
      }
    }
  });
  return lowestAvg <= 100 ? weakest : 'Not assessed yet';
}

export function useNumberCraftStore() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileRecord | null>(null);
  const [activeClassroom, setActiveClassroom] = useState<ClassroomRecord | null>(null);

  // Student's own progress & exams
  const [cloudLessons, setCloudLessons] = useState<LessonProgressRecord[]>([]);
  const [cloudExams, setCloudExams] = useState<ExamAttemptRecord[]>([]);

  // Local guest fallback state (used before sign-in)
  const [localLessons, setLocalLessons] = useState<LessonProgressRecord[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_LESSONS_KEY);
      return raw ? (JSON.parse(raw) as LessonProgressRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [localExams, setLocalExams] = useState<ExamAttemptRecord[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_EXAMS_KEY);
      return raw ? (JSON.parse(raw) as ExamAttemptRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [localLevel, setLocalLevel] = useState<QualificationLevel>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_LEVEL_KEY);
      if (raw === 'Entry 3' || raw === 'Level 1' || raw === 'Level 2') return raw;
      return 'Level 2';
    } catch {
      return 'Level 2';
    }
  });

  // Teacher real-time cohort state
  const [teacherClassrooms, setTeacherClassrooms] = useState<ClassroomRecord[]>([]);
  const [selectedTeacherClassroomId, setSelectedTeacherClassroomId] = useState<string>('');
  const [cohortEnrollments, setCohortEnrollments] = useState<EnrollmentRecord[]>([]);
  const [cohortLessons, setCohortLessons] = useState<LessonProgressRecord[]>([]);
  const [cohortExams, setCohortExams] = useState<ExamAttemptRecord[]>([]);
  const [loadingTeacherData, setLoadingTeacherData] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Ensure user profile exists & subscribe to profile
  useEffect(() => {
    if (!authReady || !user) {
      setProfile(null);
      setActiveClassroom(null);
      setCloudLessons([]);
      setCloudExams([]);
      setTeacherClassrooms([]);
      return;
    }

    const userRef = doc(db, 'users', user.uid);
    const ensureProfile = async () => {
      try {
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const safeName = sanitizeText(user.displayName || 'Learner', 60) || 'Learner';
          await setDoc(userRef, {
            uid: user.uid,
            displayName: safeName,
            targetLevel: localLevel,
            activeClassroomId: 'solo',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    };
    void ensureProfile();

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfileRecord);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`)
    );

    const lessonsQuery = query(
      collection(db, 'lessonProgress'),
      where('studentId', '==', user.uid)
    );
    const unsubLessons = onSnapshot(
      lessonsQuery,
      (snap) => {
        setCloudLessons(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as LessonProgressRecord)
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'lessonProgress')
    );

    const examsQuery = query(
      collection(db, 'examAttempts'),
      where('studentId', '==', user.uid)
    );
    const unsubExams = onSnapshot(
      examsQuery,
      (snap) => {
        const rows = snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as ExamAttemptRecord
        );
        rows.sort((a, b) => {
          const ta = (a.submittedAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tb = (b.submittedAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tb - ta;
        });
        setCloudExams(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'examAttempts')
    );

    const teacherClassQuery = query(
      collection(db, 'classrooms'),
      where('teacherId', '==', user.uid)
    );
    const unsubTeacherClasses = onSnapshot(
      teacherClassQuery,
      (snap) => {
        const classes = snap.docs.map((d) => d.data() as ClassroomRecord);
        setTeacherClassrooms(classes);
        setSelectedTeacherClassroomId((prev) => {
          if (prev && classes.some((c) => c.id === prev)) return prev;
          return classes[0]?.id ?? '';
        });
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'classrooms')
    );

    return () => {
      unsubProfile();
      unsubLessons();
      unsubExams();
      unsubTeacherClasses();
    };
  }, [authReady, user, localLevel]);

  // Fetch active joined classroom metadata for student
  useEffect(() => {
    if (!user || !profile || !profile.activeClassroomId || profile.activeClassroomId === 'solo') {
      setActiveClassroom(null);
      return;
    }
    const classRef = doc(db, 'classrooms', profile.activeClassroomId);
    const unsub = onSnapshot(
      classRef,
      (snap) => {
        if (snap.exists()) {
          setActiveClassroom(snap.data() as ClassroomRecord);
        } else {
          setActiveClassroom(null);
        }
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.GET,
          `classrooms/${profile.activeClassroomId}`
        )
    );
    return () => unsub();
  }, [user, profile]);

  // Real-time teacher listeners for selected classroom
  useEffect(() => {
    if (!user || !selectedTeacherClassroomId) {
      setCohortEnrollments([]);
      setCohortLessons([]);
      setCohortExams([]);
      return;
    }

    setLoadingTeacherData(true);
    const enrollQuery = query(
      collection(db, 'classrooms', selectedTeacherClassroomId, 'enrollments'),
      where('teacherId', '==', user.uid)
    );
    const unsubEnroll = onSnapshot(
      enrollQuery,
      (snap) => {
        setCohortEnrollments(snap.docs.map((d) => d.data() as EnrollmentRecord));
        setLoadingTeacherData(false);
      },
      (err) => {
        setLoadingTeacherData(false);
        handleFirestoreError(
          err,
          OperationType.LIST,
          `classrooms/${selectedTeacherClassroomId}/enrollments`
        );
      }
    );

    const cohortLessonsQuery = query(
      collection(db, 'lessonProgress'),
      where('teacherId', '==', user.uid)
    );
    const unsubCohortLessons = onSnapshot(
      cohortLessonsQuery,
      (snap) => {
        setCohortLessons(
          snap.docs
            .map((d) => ({ id: d.id, ...d.data() }) as LessonProgressRecord)
            .filter((item) => item.classroomId === selectedTeacherClassroomId)
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'lessonProgress')
    );

    const cohortExamsQuery = query(
      collection(db, 'examAttempts'),
      where('teacherId', '==', user.uid)
    );
    const unsubCohortExams = onSnapshot(
      cohortExamsQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as ExamAttemptRecord)
          .filter((item) => item.classroomId === selectedTeacherClassroomId);
        list.sort((a, b) => {
          const ta = (a.submittedAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tb = (b.submittedAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tb - ta;
        });
        setCohortExams(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'examAttempts')
    );

    return () => {
      unsubEnroll();
      unsubCohortLessons();
      unsubCohortExams();
    };
  }, [user, selectedTeacherClassroomId]);

  const lessonProgressList = user ? cloudLessons : localLessons;
  const examAttemptsList = user ? cloudExams : localExams;
  const targetLevel = profile?.targetLevel ?? localLevel;

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or blocked.');
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const updateTargetLevel = useCallback(
    async (level: QualificationLevel) => {
      setLocalLevel(level);
      try {
        localStorage.setItem(LOCAL_LEVEL_KEY, level);
      } catch {
        // ignore storage errors
      }
      if (user && profile) {
        const userRef = doc(db, 'users', user.uid);
        try {
          await updateDoc(userRef, {
            targetLevel: level,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
        }
      }
    },
    [user, profile]
  );

  const syncEnrollmentSummary = useCallback(
    async (
      nextLessons: LessonProgressRecord[],
      nextExams: ExamAttemptRecord[]
    ) => {
      if (!user || !profile || !activeClassroom) return;
      const enrollRef = doc(
        db,
        'classrooms',
        activeClassroom.id,
        'enrollments',
        user.uid
      );
      const lessonsCompleted = nextLessons.filter((l) => l.status === 'completed').length;
      const examsCompleted = nextExams.length;
      const avgScore =
        examsCompleted > 0
          ? Math.round(
              nextExams.reduce((acc, cur) => acc + cur.score, 0) / examsCompleted
            )
          : lessonsCompleted > 0
          ? Math.round(
              nextLessons.reduce((acc, cur) => acc + cur.masteryScore, 0) /
                nextLessons.length
            )
          : 0;
      const weakestTopic = computeWeakestTopic(nextLessons, nextExams);

      try {
        const existingSnap = await getDoc(enrollRef);
        const safeName = sanitizeText(profile.displayName || user.displayName || 'Learner', 60);
        if (existingSnap.exists()) {
          await updateDoc(enrollRef, {
            studentName: safeName,
            targetLevel: profile.targetLevel,
            lessonsCompleted,
            examsCompleted,
            avgScore,
            weakestTopic,
            lastActiveAt: serverTimestamp(),
          });
        } else {
          await setDoc(enrollRef, {
            classroomId: activeClassroom.id,
            teacherId: activeClassroom.teacherId,
            studentId: user.uid,
            studentName: safeName,
            targetLevel: profile.targetLevel,
            lessonsCompleted,
            examsCompleted,
            avgScore,
            weakestTopic,
            joinedAt: serverTimestamp(),
            lastActiveAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `classrooms/${activeClassroom.id}/enrollments/${user.uid}`
        );
      }
    },
    [user, profile, activeClassroom]
  );

  const saveLessonProgress = useCallback(
    async (params: {
      lessonId: string;
      completedSteps: number;
      totalSteps: number;
      masteryScore: number;
      status: 'in_progress' | 'completed';
    }) => {
      const lessonDef = LESSONS.find((l) => l.id === params.lessonId);
      if (!lessonDef) return;

      const clampedSteps = Math.max(0, Math.min(params.totalSteps, params.completedSteps));
      const clampedScore = Math.max(0, Math.min(100, Math.round(params.masteryScore)));

      if (!user) {
        const next: LessonProgressRecord[] = [
          ...localLessons.filter((l) => l.lessonId !== params.lessonId),
          {
            id: `local_${params.lessonId}`,
            studentId: 'guest',
            studentName: 'Guest Learner',
            classroomId: 'solo',
            teacherId: 'none',
            lessonId: params.lessonId,
            topic: lessonDef.topic,
            level: lessonDef.level,
            completedSteps: clampedSteps,
            totalSteps: params.totalSteps,
            masteryScore: clampedScore,
            status: params.status,
          },
        ];
        setLocalLessons(next);
        try {
          localStorage.setItem(LOCAL_LESSONS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return;
      }

      const progressId = sanitizeId(`${user.uid}_${params.lessonId}`);
      const progressRef = doc(db, 'lessonProgress', progressId);
      const existing = cloudLessons.find((l) => l.lessonId === params.lessonId);

      // Completed lessons are terminal-locked in Firestore rules unless admin; allow local sandbox replay without failing
      if (existing && existing.status === 'completed') {
        return;
      }

      const safeName = sanitizeText(profile?.displayName || user.displayName || 'Learner', 60);
      const classroomId = activeClassroom ? activeClassroom.id : 'solo';
      const teacherId = activeClassroom ? activeClassroom.teacherId : 'none';

      try {
        if (!existing) {
          await setDoc(progressRef, {
            studentId: user.uid,
            studentName: safeName,
            classroomId,
            teacherId,
            lessonId: params.lessonId,
            topic: lessonDef.topic,
            level: lessonDef.level,
            completedSteps: clampedSteps,
            totalSteps: params.totalSteps,
            masteryScore: clampedScore,
            status: params.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(progressRef, {
            studentName: safeName,
            completedSteps: clampedSteps,
            masteryScore: clampedScore,
            status: params.status,
            updatedAt: serverTimestamp(),
          });
        }

        const updatedList: LessonProgressRecord[] = [
          ...cloudLessons.filter((l) => l.lessonId !== params.lessonId),
          {
            id: progressId,
            studentId: user.uid,
            studentName: safeName,
            classroomId,
            teacherId,
            lessonId: params.lessonId,
            topic: lessonDef.topic,
            level: lessonDef.level,
            completedSteps: clampedSteps,
            totalSteps: params.totalSteps,
            masteryScore: clampedScore,
            status: params.status,
          },
        ];
        await syncEnrollmentSummary(updatedList, cloudExams);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `lessonProgress/${progressId}`);
      }
    },
    [user, profile, activeClassroom, cloudLessons, cloudExams, localLessons, syncEnrollmentSummary]
  );

  const submitExamAttempt = useCallback(
    async (params: {
      paperId: string;
      paperTitle: string;
      level: QualificationLevel;
      score: number;
      marksEarned: number;
      totalMarks: number;
      durationSeconds: number;
      passed: boolean;
      topicBreakdown: TopicBreakdown;
    }) => {
      const clampedDuration = Math.max(1, Math.min(7200, Math.round(params.durationSeconds)));
      const clampedScore = Math.max(0, Math.min(100, Math.round(params.score)));

      if (!user) {
        const localRecord: ExamAttemptRecord = {
          id: `local_${params.paperId}_${Date.now()}`,
          studentId: 'guest',
          studentName: 'Guest Learner',
          classroomId: 'solo',
          teacherId: 'none',
          paperId: params.paperId,
          paperTitle: params.paperTitle,
          level: params.level,
          score: clampedScore,
          marksEarned: params.marksEarned,
          totalMarks: params.totalMarks,
          durationSeconds: clampedDuration,
          passed: params.passed,
          topicBreakdown: params.topicBreakdown,
          status: 'submitted',
          teacherNote: '',
          submittedAt: { seconds: Math.floor(Date.now() / 1000) },
        };
        const next = [localRecord, ...localExams];
        setLocalExams(next);
        try {
          localStorage.setItem(LOCAL_EXAMS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return;
      }

      const attemptId = sanitizeId(`${user.uid}_${params.paperId}_${Date.now()}`);
      const attemptRef = doc(db, 'examAttempts', attemptId);
      const safeName = sanitizeText(profile?.displayName || user.displayName || 'Learner', 60);
      const classroomId = activeClassroom ? activeClassroom.id : 'solo';
      const teacherId = activeClassroom ? activeClassroom.teacherId : 'none';

      const payload: Omit<ExamAttemptRecord, 'id'> = {
        studentId: user.uid,
        studentName: safeName,
        classroomId,
        teacherId,
        paperId: sanitizeId(params.paperId),
        paperTitle: sanitizeText(params.paperTitle, 100),
        level: params.level,
        score: clampedScore,
        marksEarned: params.marksEarned,
        totalMarks: params.totalMarks,
        durationSeconds: clampedDuration,
        passed: params.passed,
        topicBreakdown: {
          number: Math.max(0, Math.min(100, Math.round(params.topicBreakdown.number))),
          measures: Math.max(0, Math.min(100, Math.round(params.topicBreakdown.measures))),
          data: Math.max(0, Math.min(100, Math.round(params.topicBreakdown.data))),
        },
        status: 'submitted',
        teacherNote: '',
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(attemptRef, payload);
        const nextExams = [{ id: attemptId, ...payload }, ...cloudExams];
        await syncEnrollmentSummary(cloudLessons, nextExams);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `examAttempts/${attemptId}`);
      }
    },
    [user, profile, activeClassroom, cloudLessons, cloudExams, localExams, syncEnrollmentSummary]
  );

  const createClassroom = useCallback(
    async (title: string, level: QualificationLevel, customCode?: string): Promise<string> => {
      if (!user) throw new Error('Please sign in first to create a classroom.');
      const rawCode = (customCode || `FS${Math.floor(1000 + Math.random() * 9000)}`)
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, '')
        .slice(0, 16);
      if (rawCode.length < 4) {
        throw new Error('Join code must be at least 4 alphanumeric characters.');
      }
      const classRef = doc(db, 'classrooms', rawCode);
      try {
        const existing = await getDoc(classRef);
        if (existing.exists()) {
          throw new Error(`Classroom code ${rawCode} is already taken. Try another code.`);
        }
        const safeTeacherName = sanitizeText(user.displayName || 'Educator', 60) || 'Educator';
        await setDoc(classRef, {
          id: rawCode,
          title: sanitizeText(title, 80),
          level,
          teacherId: user.uid,
          teacherName: safeTeacherName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setSelectedTeacherClassroomId(rawCode);
        return rawCode;
      } catch (err) {
        if (err instanceof Error && err.message.includes('already taken')) {
          throw err;
        }
        handleFirestoreError(err, OperationType.CREATE, `classrooms/${rawCode}`);
      }
    },
    [user]
  );

  const joinClassroom = useCallback(
    async (rawCode: string): Promise<ClassroomRecord> => {
      if (!user || !profile) {
        throw new Error('Please sign in with Google to join a classroom.');
      }
      const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (code.length < 3 || code.length > 32) {
        throw new Error('Enter a valid 4–16 character classroom join code.');
      }
      const classRef = doc(db, 'classrooms', code);
      try {
        const snap = await getDoc(classRef);
        if (!snap.exists()) {
          throw new Error(`No classroom found for join code "${code}".`);
        }
        const classroom = snap.data() as ClassroomRecord;
        await updateDoc(doc(db, 'users', user.uid), {
          activeClassroomId: classroom.id,
          updatedAt: serverTimestamp(),
        });

        const enrollRef = doc(db, 'classrooms', classroom.id, 'enrollments', user.uid);
        const enrollSnap = await getDoc(enrollRef);
        const lessonsCompleted = cloudLessons.filter((l) => l.status === 'completed').length;
        const examsCompleted = cloudExams.length;
        const avgScore =
          examsCompleted > 0
            ? Math.round(cloudExams.reduce((a, c) => a + c.score, 0) / examsCompleted)
            : 0;
        const weakestTopic = computeWeakestTopic(cloudLessons, cloudExams);
        const safeName = sanitizeText(profile.displayName || user.displayName || 'Learner', 60);

        if (!enrollSnap.exists()) {
          await setDoc(enrollRef, {
            classroomId: classroom.id,
            teacherId: classroom.teacherId,
            studentId: user.uid,
            studentName: safeName,
            targetLevel: profile.targetLevel,
            lessonsCompleted,
            examsCompleted,
            avgScore,
            weakestTopic,
            joinedAt: serverTimestamp(),
            lastActiveAt: serverTimestamp(),
          });
        } else {
          await updateDoc(enrollRef, {
            studentName: safeName,
            targetLevel: profile.targetLevel,
            lessonsCompleted,
            examsCompleted,
            avgScore,
            weakestTopic,
            lastActiveAt: serverTimestamp(),
          });
        }
        return classroom;
      } catch (err) {
        if (err instanceof Error && err.message.includes('No classroom found')) {
          throw err;
        }
        handleFirestoreError(err, OperationType.WRITE, `classrooms/${code}/enrollments/${user.uid}`);
      }
    },
    [user, profile, cloudLessons, cloudExams]
  );

  const reviewExamAttempt = useCallback(
    async (attemptId: string, note: string) => {
      if (!user) return;
      const attemptRef = doc(db, 'examAttempts', attemptId);
      try {
        await updateDoc(attemptRef, {
          status: 'reviewed',
          teacherNote: sanitizeText(note, 500),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `examAttempts/${attemptId}`);
      }
    },
    [user]
  );

  const studentSummary = useMemo(() => {
    const completedLessons = lessonProgressList.filter((l) => l.status === 'completed').length;
    const examsTaken = examAttemptsList.length;
    const examsPassed = examAttemptsList.filter((e) => e.passed).length;
    const avgScore =
      examsTaken > 0
        ? Math.round(examAttemptsList.reduce((acc, e) => acc + e.score, 0) / examsTaken)
        : completedLessons > 0
        ? Math.round(
            lessonProgressList.reduce((acc, l) => acc + l.masteryScore, 0) /
              lessonProgressList.length
          )
        : 0;
    const passRate = examsTaken > 0 ? Math.round((examsPassed / examsTaken) * 100) : 0;
    const weakestTopic = computeWeakestTopic(lessonProgressList, examAttemptsList);

    return {
      completedLessons,
      totalLessons: LESSONS.length,
      examsTaken,
      examsPassed,
      avgScore,
      passRate,
      weakestTopic,
    };
  }, [lessonProgressList, examAttemptsList]);

  return {
    user,
    authReady,
    authError,
    profile,
    targetLevel,
    activeClassroom,
    lessonProgressList,
    examAttemptsList,
    studentSummary,
    teacherClassrooms,
    selectedTeacherClassroomId,
    setSelectedTeacherClassroomId,
    cohortEnrollments,
    cohortLessons,
    cohortExams,
    loadingTeacherData,
    signInWithGoogle,
    signOutUser,
    updateTargetLevel,
    saveLessonProgress,
    submitExamAttempt,
    createClassroom,
    joinClassroom,
    reviewExamAttempt,
  };
}
