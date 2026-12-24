import React, { useEffect, useRef } from 'react';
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

const SHORT_TOPIC: Record<LectureId, string> = {
  '07': '入出力',
  '08': '記憶装置',
  '09': '命令・ADDR',
  '10': '高速化',
  '11': '大容量化',
  '12': 'CPU高速',
};

/** 朝日新聞ABC予想特集スタイルの追従型チャプターナビゲーション（アクティブタブ自動スクロール対応） */
export const StickyNav: React.FC<StickyNavProps> = ({ route, completedLectures, onNavigate }) => {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeKey = route.page === 'home' ? 'home' : route.page === 'exam' ? 'exam' : route.id;
    const el = itemRefs.current[activeKey];
    if (el) {
      el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
  }, [route]);

  return (
    <nav className="sticky-nav" aria-label="回別ナビゲーション">
      <div className="sticky-nav-inner">
        <button
          ref={(el) => { itemRefs.current.home = el; }}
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
              ref={(el) => { itemRefs.current[lec.id] = el; }}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              style={{ ['--item-color' as string]: lec.themeColor }}
              onClick={() => onNavigate(`#/lecture/${lec.id}`)}
              title={`${lec.numberLabel} ${lec.title}`}
            >
              <span className="nav-num">{lec.shortLabel}</span>
              <span className="nav-label-full">{SHORT_TOPIC[lec.id]}</span>
              <span className="nav-label-short">回</span>
              {isDone && <CheckCircle2 className="nav-check" aria-label="学習完了" />}
            </button>
          );
        })}

        <div className="nav-spacer" />

        <button
          ref={(el) => { itemRefs.current.exam = el; }}
          type="button"
          className={`nav-exam-btn ${route.page === 'exam' ? 'active' : ''}`}
          onClick={() => onNavigate('#/mock-exam')}
        >
          <ClipboardCheck size={14} />
          <span className="nav-exam-label">模擬テスト</span>
        </button>
      </div>
    </nav>
  );
};
