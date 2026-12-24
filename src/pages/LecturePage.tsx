import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookmarkCheck, ClipboardCheck, RotateCcw, Star } from 'lucide-react';
import { Lec07BusAndDmaAnim } from '../components/animations/Lec07BusAndDmaAnim';
import { Lec08MemoryHddAnim } from '../components/animations/Lec08MemoryHddAnim';
import { Lec09CpuAddressAnim } from '../components/animations/Lec09CpuAddressAnim';
import { Lec10CacheAnim } from '../components/animations/Lec10CacheAnim';
import { Lec11VirtualMemAnim } from '../components/animations/Lec11VirtualMemAnim';
import { Lec12PipelineAnim } from '../components/animations/Lec12PipelineAnim';
import { ChapterBanner } from '../components/layout/ChapterBanner';
import { DeepDiveButton, DeepDiveModal } from '../components/layout/DeepDiveModal';
import { RingNoteBox } from '../components/layout/RingNoteBox';
import { StickyFormulaBar } from '../components/layout/StickyFormulaBar';
import { QuestionAnswerValue, QuestionCard } from '../components/study/QuestionCard';
import { TermTable } from '../components/study/TermTable';
import { LECTURES } from '../data/lectures';
import { DeepDiveItem, LectureData, StudyProgress } from '../types/study';

interface LecturePageProps {
  lecture: LectureData;
  progress: StudyProgress;
  onToggleComplete: () => void;
  onQuestionGraded: (questionId: string, isCorrect: boolean) => void;
  onNavigate: (hash: string) => void;
}

/** 各回（第07回〜第12回）の統一学習ページ */
export const LecturePage: React.FC<LecturePageProps> = ({
  lecture,
  progress,
  onToggleComplete,
  onQuestionGraded,
  onNavigate,
}) => {
  const [modalItem, setModalItem] = useState<DeepDiveItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, QuestionAnswerValue>>({});
  const [resetVersion, setResetVersion] = useState(0);

  const handleResetLectureQuiz = () => {
    setAnswers({});
    setResetVersion((v) => v + 1);
  };

  const curIdx = LECTURES.findIndex((l) => l.id === lecture.id);
  const prevLec = curIdx > 0 ? LECTURES[curIdx - 1] : null;
  const nextLec = curIdx < LECTURES.length - 1 ? LECTURES[curIdx + 1] : null;
  const isCompleted = progress.completedLectures.includes(lecture.id);

  const renderAnimation = () => {
    switch (lecture.id) {
      case '07': return <Lec07BusAndDmaAnim />;
      case '08': return <Lec08MemoryHddAnim />;
      case '09': return <Lec09CpuAddressAnim />;
      case '10': return <Lec10CacheAnim />;
      case '11': return <Lec11VirtualMemAnim />;
      case '12': return <Lec12PipelineAnim />;
    }
  };

  return (
    <div style={{ ['--chapter-color' as string]: lecture.themeColor }}>
      <ChapterBanner
        numberLabel={lecture.numberLabel}
        shortLabel={lecture.shortLabel}
        title={lecture.title}
        subtitle={lecture.subtitle}
        sourceRef={lecture.sourceRef}
        themeColor={lecture.themeColor}
        hasPredicted={lecture.hasPredicted}
        isCompleted={isCompleted}
        onToggleComplete={onToggleComplete}
      />

      <StickyFormulaBar
        lectureLabel={lecture.numberLabel}
        formulas={lecture.formulas}
        themeColor={lecture.themeColor}
      />

      <main className="container-wide" style={{ paddingTop: 32, display: 'flex', flexDirection: 'column', gap: 44 }}>
        {/* ★本番予告アラート */}
        {lecture.predictedNote && (
          <div
            style={{
              padding: '14px 18px',
              borderRadius: 14,
              background: '#fef2f2',
              border: '2.5px solid #dc2626',
              color: '#991b1b',
              fontWeight: 800,
              fontSize: '0.94rem',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Star size={20} fill="#dc2626" color="#dc2626" style={{ flexShrink: 0 }} />
            <span>{lecture.predictedNote}</span>
          </div>
        )}

        {/* 要点まとめ（リングノート枠） */}
        <section>
          <RingNoteBox title={`${lecture.numberLabel} の要点まとめ`} icon={<BookmarkCheck size={16} />} themeColor={lecture.themeColor}>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.95rem', fontWeight: 700, color: 'var(--ink)' }}>
              {lecture.summaryPoints.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
            {lecture.conventions.length > 0 && (
              <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 10, background: '#f8fafc', border: '1.5px dashed #cbd5e1', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                <strong>この資料での約束：</strong>
                {lecture.conventions.join(' ／ ')}
              </div>
            )}
            {lecture.deepDives.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
                {lecture.deepDives.map((dd) => (
                  <DeepDiveButton key={dd.id} label={dd.buttonLabel} onClick={() => setModalItem(dd)} />
                ))}
              </div>
            )}
          </RingNoteBox>
        </section>

        {/* インタラクティブ図解＆アニメーション */}
        <section>
          <div className="section-heading">
            <span className="section-heading-eyebrow">Interactive Visuals</span>
            <h2>動かして理解するアニメーション図解</h2>
            <div className="section-heading-bar" />
          </div>
          {renderAnimation()}
        </section>

        {/* 用語暗記表（赤シート対応） */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="section-heading">
            <span className="section-heading-eyebrow">Memory Tables</span>
            <h2>用語の暗記表（赤シート対応）</h2>
            <div className="section-heading-bar" />
            <p>「赤シート暗記」ボタンを押すと重要語が隠れます。タップして答え合わせ！</p>
          </div>
          {lecture.tables.map((t) => (
            <TermTable key={t.id} data={t} themeColor={lecture.themeColor} />
          ))}
        </section>

        {/* 演習・練習問題 */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="section-heading">
            <span className="section-heading-eyebrow">Practice & Exercises</span>
            <h2>{lecture.numberLabel} 演習・練習問題（全{lecture.questions.length}問）</h2>
            <div className="section-heading-bar" />
            <p>授業スライド・配布PDFの全問題を収録。その場で自動採点・解説表示できます。</p>
            <div style={{ marginTop: 12 }}>
              <button type="button" className="btn btn-sm" onClick={handleResetLectureQuiz}>
                <RotateCcw size={14} /> この回の問題をすべてリセット
              </button>
            </div>
          </div>
          {lecture.questions.map((q) => (
            <QuestionCard
              key={`${q.id}-${resetVersion}`}
              question={q}
              themeColor={lecture.themeColor}
              value={answers[q.id] ?? {}}
              onChange={(next) => setAnswers((prev) => ({ ...prev, [q.id]: next }))}
              onGraded={onQuestionGraded}
            />
          ))}
        </section>

        {/* 前後の回ナビ */}
        <section
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 18,
            borderTop: '2px dashed #cbd5e1',
          }}
        >
          {prevLec ? (
            <button type="button" className="btn" onClick={() => onNavigate(`#/lecture/${prevLec.id}`)}>
              <ArrowLeft size={16} /> {prevLec.numberLabel} {prevLec.title}
            </button>
          ) : (
            <button type="button" className="btn" onClick={() => onNavigate('#/')}>
              <ArrowLeft size={16} /> TOPページへ
            </button>
          )}

          {nextLec ? (
            <button type="button" className="btn btn-primary" onClick={() => onNavigate(`#/lecture/${nextLec.id}`)}>
              {nextLec.numberLabel} {nextLec.title} <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="btn"
              style={{ background: '#dc2626', color: '#fff' }}
              onClick={() => onNavigate('#/mock-exam')}
            >
              <ClipboardCheck size={16} /> 仕上げの模擬テストへ <ArrowRight size={16} />
            </button>
          )}
        </section>
      </main>

      <DeepDiveModal item={modalItem} onClose={() => setModalItem(null)} />
    </div>
  );
};
