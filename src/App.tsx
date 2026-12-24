import React, { useCallback, useEffect, useState } from 'react';
import { MockExamPage } from './components/exam/MockExamPage';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { AppRoute, StickyNav } from './components/layout/StickyNav';
import { LECTURE_MAP } from './data/lectures';
import { HomePage } from './pages/HomePage';
import { LecturePage } from './pages/LecturePage';
import { ExamScoreRecord, LectureId, StudyProgress } from './types/study';
import {
  loadProgress,
  recordExamHistory,
  recordQuestionResult,
  toggleLectureCompleted,
} from './utils/storage';

const VALID_LECTURES = new Set<LectureId>(['07', '08', '09', '10', '11', '12']);

function parseHash(hash: string): AppRoute {
  const clean = hash.replace(/^#/, '') || '/';
  if (clean.startsWith('/mock-exam')) return { page: 'exam' };
  const match = clean.match(/^\/lecture\/(\d{2})$/);
  if (match && VALID_LECTURES.has(match[1] as LectureId)) {
    return { page: 'lecture', id: match[1] as LectureId };
  }
  return { page: 'home' };
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((hash: string) => {
    if (window.location.hash === hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = hash;
  }, []);

  const handleToggleLecture = useCallback((id: LectureId) => {
    setProgress((prev) => toggleLectureCompleted(prev, id));
  }, []);

  const handleQuestionGraded = useCallback((questionId: string, isCorrect: boolean) => {
    setProgress((prev) => recordQuestionResult(prev, questionId, isCorrect));
  }, []);

  const handleRecordExam = useCallback((record: ExamScoreRecord) => {
    setProgress((prev) => recordExamHistory(prev, record));
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <StickyNav
        route={route}
        completedLectures={progress.completedLectures}
        onNavigate={navigate}
      />

      <div style={{ flex: 1 }}>
        {route.page === 'home' && <HomePage progress={progress} onNavigate={navigate} />}
        {route.page === 'lecture' && (
          <LecturePage
            key={route.id}
            lecture={LECTURE_MAP[route.id]}
            progress={progress}
            onToggleComplete={() => handleToggleLecture(route.id)}
            onQuestionGraded={handleQuestionGraded}
            onNavigate={navigate}
          />
        )}
        {route.page === 'exam' && (
          <MockExamPage
            progress={progress}
            onRecordResult={handleRecordExam}
            onQuestionGraded={handleQuestionGraded}
            onNavigate={navigate}
          />
        )}
      </div>

      <footer className="site-footer">
        <p style={{ fontWeight: 800, color: 'var(--ink)' }}>
          計算機工学I（OD50）テスト対策サイト
        </p>
        <p style={{ marginTop: 4 }}>
          第07回〜第12回 授業配布資料およびテスト対策資料（応用情報工学科）準拠
        </p>
        <p style={{ marginTop: 4, fontSize: '0.78rem' }}>
          ※ 学習進捗・苦手問題・模擬テスト履歴はこのブラウザの localStorage に保存されます。
        </p>
      </footer>

      <ScrollToTop />
    </div>
  );
};

export default App;
