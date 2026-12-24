import React from 'react';
import { CheckCircle2, Circle, Star } from 'lucide-react';

interface ChapterBannerProps {
  numberLabel: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  sourceRef: string;
  themeColor: string;
  hasPredicted?: boolean;
  isCompleted?: boolean;
  onToggleComplete?: () => void;
}

/** 全幅の章カバーバナー */
export const ChapterBanner: React.FC<ChapterBannerProps> = ({
  numberLabel,
  shortLabel,
  title,
  subtitle,
  sourceRef,
  themeColor,
  hasPredicted,
  isCompleted,
  onToggleComplete,
}) => {
  return (
    <header className="chapter-banner" style={{ background: themeColor }}>
      <div className="chapter-banner-bgnum" aria-hidden="true">
        {shortLabel}
      </div>
      <div className="chapter-banner-inner">
        <div className="chapter-banner-meta">
          <span className="chapter-pill">{numberLabel}</span>
          <span className="chapter-pill">{sourceRef}</span>
          {hasPredicted && (
            <span
              className="chapter-pill"
              style={{ background: '#fef2f2', color: '#b91c1c', borderColor: '#fff' }}
            >
              <Star size={13} fill="#b91c1c" /> 本番出題予告あり
            </span>
          )}
        </div>
        <h1>
          {numberLabel} {title}
        </h1>
        <p className="chapter-banner-sub">{subtitle}</p>
        {onToggleComplete && (
          <div style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: isCompleted ? '#0f172a' : 'rgba(255,255,255,0.95)',
                color: isCompleted ? '#fff' : '#0f172a',
              }}
              onClick={onToggleComplete}
            >
              {isCompleted ? <CheckCircle2 size={15} color="#10b981" /> : <Circle size={15} />}
              {isCompleted ? 'この回は学習完了済み' : '学習完了にする'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
