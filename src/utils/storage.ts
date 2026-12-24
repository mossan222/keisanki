import { ExamScoreRecord, LectureId, StudyProgress } from '../types/study';

const STORAGE_KEY = 'keisanki_od50_progress_v1';

const DEFAULT_PROGRESS: StudyProgress = {
  completedLectures: [],
  answeredQuestions: {},
  wrongQuestionIds: [],
  examHistory: [],
};

/** 学習進捗を localStorage から読み込む */
export function loadProgress(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      completedLectures: Array.isArray(parsed.completedLectures) ? parsed.completedLectures : [],
      answeredQuestions: parsed.answeredQuestions && typeof parsed.answeredQuestions === 'object' ? parsed.answeredQuestions : {},
      wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/** 学習進捗を localStorage へ保存する */
export function saveProgress(progress: StudyProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ストレージ容量超過やプライベートモードでは無視
  }
}

/** 各回の完了フラグをトグル */
export function toggleLectureCompleted(prev: StudyProgress, id: LectureId): StudyProgress {
  const exists = prev.completedLectures.includes(id);
  const completedLectures = exists
    ? prev.completedLectures.filter((x) => x !== id)
    : [...prev.completedLectures, id];
  const next = { ...prev, completedLectures };
  saveProgress(next);
  return next;
}

/** 問題解答結果を記録（苦手リストも自動更新） */
export function recordQuestionResult(prev: StudyProgress, questionId: string, isCorrect: boolean): StudyProgress {
  const answeredQuestions = { ...prev.answeredQuestions, [questionId]: isCorrect };
  const wrongSet = new Set(prev.wrongQuestionIds);
  if (isCorrect) {
    wrongSet.delete(questionId);
  } else {
    wrongSet.add(questionId);
  }
  const next: StudyProgress = {
    ...prev,
    answeredQuestions,
    wrongQuestionIds: Array.from(wrongSet),
  };
  saveProgress(next);
  return next;
}

/** 模擬テスト結果を履歴に追加（最新10件保持） */
export function recordExamHistory(prev: StudyProgress, record: ExamScoreRecord): StudyProgress {
  const next: StudyProgress = {
    ...prev,
    examHistory: [record, ...prev.examHistory].slice(0, 10),
  };
  saveProgress(next);
  return next;
}
