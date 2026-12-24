import React from 'react';
import { CheckCircle2, ClipboardCheck, Home } from 'lucide-react';
import { LECTURES } from '../../data/lectures';
import { LectureId } from '../../types/study';

export type AppRoute =
  | { page: 'home' }
  | { page: 'lecture'; id: LectureId }
  | { page: 'exam' };

interface StickyNavProps {
  route: AppRoute;
  completedLectures: LectureId[];
  onNavigate: (hash: string) => void;
}

/** 朝日新聞ABC予想特集スタイルの追従型チャプターナビゲーション */
export const StickyNav: React.FC<StickyNavProps> = ({ route, completedLectures, onNavigate }) => {
  return (
    <nav className="sticky-nav" aria-label="回別ナビゲーション">
      <div className="sticky-nav-inner">
        <button
          type="button"
          className={`nav-item ${route.page === 'home' ? 'active' : ''}`}
          style={{ ['--item-color' as string]: 'var(--theme-top)' }}
          onClick={() => onNavigate('#/')}
        >
          <Home size={15} />
          <span>TOP</span>
        </button>

        {LECTURES.map((lec) => {
          const isActive = route.page === 'lecture' && route.id === lec.id;
          const isDone = completedLectures.includes(lec.id);
          return (
            <button
              key={lec.id}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              style={{ ['--item-color' as string]: lec.themeColor }}
              onClick={() => onNavigate(`#/lecture/${lec.id}`)}
              title={`${lec.numberLabel} ${lec.title}`}
            >
              <span className="nav-num">{lec.shortLabel}</span>
              <span>{lec.numberLabel}</span>
              {isDone && <CheckCircle2 className="nav-check" aria-label="学習完了" />}
            </button>
          );
        })}

        <div className="nav-spacer" />

        <button
          type="button"
          className={`nav-exam-btn ${route.page === 'exam' ? 'active' : ''}`}
          onClick={() => onNavigate('#/mock-exam')}
        >
          <ClipboardCheck size={15} />
          <span>模擬テスト</span>
        </button>
      </div>
    </nav>
  );
};
