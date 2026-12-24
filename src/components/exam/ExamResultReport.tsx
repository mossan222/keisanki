import React from 'react';
import { Award, ArrowRight, Edit3, RotateCcw, Shuffle } from 'lucide-react';
import { LECTURE_MAP } from '../../data/lectures';
import { ExamCategory, ExamScoreRecord, LectureId } from '../../types/study';

interface ExamResultReportProps {
  record: ExamScoreRecord;
  onEditAgain: () => void;
  onRetrySame: () => void;
  onRetryNew: () => void;
  onJumpLecture: (id: LectureId) => void;
}

const CAT_LABELS: Record<ExamCategory, string> = {
  select: '大問1：用語選択',
  tf: '大問2：正誤（○×）',
  input: '大問3：用語記述',
  calc: '大問4：計算問題',
};

/** 模擬テスト採点後の総合スコア＆大問別・回別弱点分析レポート */
export const ExamResultReport: React.FC<ExamResultReportProps> = ({
  record,
  onEditAgain,
  onRetrySame,
  onRetryNew,
  onJumpLecture,
}) => {
  const pct = record.total > 0 ? Math.round((record.earned / record.total) * 100) : 0;
  const rank =
    pct >= 90 ? { label: 'S：本番バッチリ！', color: '#059669' } :
    pct >= 75 ? { label: 'A：合格圏内！', color: '#0284c7' } :
    pct >= 60 ? { label: 'B：あと少し復習', color: '#d97706' } :
    { label: 'C：弱点回を集中確認', color: '#dc2626' };

  const lectureEntries = Object.entries(record.byLecture) as Array<[LectureId, { earned: number; total: number }]>;

  return (
    <section className="card-hard anim-pop" style={{ borderColor: '#0f172a', marginBottom: 28 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 58, height: 58, borderRadius: 16, background: rank.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2.5px solid #0f172a' }}>
            <Award size={30} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ink-muted)' }}>{record.title} の採点結果</div>
            <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', lineHeight: 1.1 }}>
              {record.earned} <span style={{ fontSize: '1.1rem', color: 'var(--ink-muted)' }}>/ {record.total} 点（{pct}%）</span>
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 900, color: rank.color, marginTop: 2 }}>{rank.label}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn btn-sm" onClick={onEditAgain}>
            <Edit3 size={14} /> 解答を修正して再採点
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onRetrySame}>
            <RotateCcw size={14} /> 同じ問題で解き直す
          </button>
          {record.mode === 'random' && (
            <button type="button" className="btn btn-sm" onClick={onRetryNew}>
              <Shuffle size={14} /> 新しい問題で挑戦
            </button>
          )}
        </div>
      </div>

      <div className="auto-grid-cards" style={{ marginTop: 20 }}>
        {/* 大問別スコア */}
        <div>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 900, marginBottom: 10 }}>大問別の正答率</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(['select', 'tf', 'input', 'calc'] as ExamCategory[]).map((cat) => {
              const s = record.byCategory[cat];
              if (!s || s.total === 0) return null;
              const cp = Math.round((s.earned / s.total) * 100);
              return (
                <div key={cat}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: 3 }}>
                    <span>{CAT_LABELS[cat]}</span>
                    <span className="mono">{s.earned}/{s.total} ({cp}%)</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden', border: '1px solid #0f172a' }}>
                    <div style={{ width: `${cp}%`, height: '100%', background: cp >= 80 ? '#10b981' : cp >= 60 ? '#f59e0b' : '#ef4444' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 回別弱点分析 */}
        <div>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 900, marginBottom: 10 }}>回別の正答率（復習ジャンプ）</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {lectureEntries.sort((a, b) => a[0].localeCompare(b[0])).map(([id, s]) => {
              const lp = s.total > 0 ? Math.round((s.earned / s.total) * 100) : 0;
              const lec = LECTURE_MAP[id];
              return (
                <div key={id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 46, fontSize: '0.76rem', fontWeight: 900, color: lec.themeColor, flexShrink: 0 }}>{lec.numberLabel}</span>
                  <div style={{ flex: '1 1 80px', minWidth: 60, height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden', border: '1px solid #0f172a' }}>
                    <div style={{ width: `${lp}%`, height: '100%', background: lec.themeColor }} />
                  </div>
                  <span className="mono" style={{ width: 38, fontSize: '0.76rem', fontWeight: 800, textAlign: 'right', flexShrink: 0 }}>{lp}%</span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ padding: '2px 8px', fontSize: '0.72rem', flexShrink: 0 }}
                    onClick={() => onJumpLecture(id)}
                  >
                    復習 <ArrowRight size={11} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
