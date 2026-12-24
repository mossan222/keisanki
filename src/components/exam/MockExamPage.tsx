import React, { useEffect, useState } from 'react';
import { BookOpen, CheckSquare, Clock, Edit3, Flame, RefreshCw, RotateCcw, Shuffle, Target, Zap } from 'lucide-react';
import { generateMockExam, MockExamMode, MockExamPaper } from '../../data/mockExam';
import { LECTURE_MAP } from '../../data/lectures';
import { ExamCategory, ExamScoreRecord, LectureId, StudyProgress } from '../../types/study';
import { ChapterBanner } from '../layout/ChapterBanner';
import { evaluateQuestion, QuestionAnswerValue, QuestionCard } from '../study/QuestionCard';
import { ExamResultReport } from './ExamResultReport';
import { TermPickerModal } from './TermPickerModal';

interface MockExamPageProps {
  progress: StudyProgress;
  onRecordResult: (record: ExamScoreRecord) => void;
  onQuestionGraded: (questionId: string, isCorrect: boolean) => void;
  onNavigate: (hash: string) => void;
}

/** 模擬テストページ（セットA / セットB / ランダム / 形式別ドリル / 苦手復習） */
export const MockExamPage: React.FC<MockExamPageProps> = ({
  progress,
  onRecordResult,
  onQuestionGraded,
  onNavigate,
}) => {
  const [paper, setPaper] = useState<MockExamPaper | null>(null);
  const [answers, setAnswers] = useState<Record<string, QuestionAnswerValue>>({});
  const [graded, setGraded] = useState(false);
  const [latestRecord, setLatestRecord] = useState<ExamScoreRecord | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pickerState, setPickerState] = useState<{ open: boolean; readOnly: boolean; onPick: ((term: string) => void) | null }>({
    open: false,
    readOnly: false,
    onPick: null,
  });

  useEffect(() => {
    if (!paper || graded) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [paper, graded]);

  const startExam = (mode: MockExamMode) => {
    const nextPaper = generateMockExam(mode, progress.wrongQuestionIds);
    setPaper(nextPaper);
    setAnswers({});
    setGraded(false);
    setLatestRecord(null);
    setElapsedSec(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** 入力内容を維持したまま編集・再採点可能にする */
  const handleEditExamAgain = () => {
    setGraded(false);
    setLatestRecord(null);
  };

  /** 同じ問題セットのまま回答を全クリアして解き直す */
  const handleRetrySameExam = () => {
    setAnswers({});
    setGraded(false);
    setLatestRecord(null);
    setElapsedSec(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGradeAll = () => {
    if (!paper) return;
    const byCategory: Record<ExamCategory, { earned: number; total: number }> = {
      select: { earned: 0, total: 0 },
      tf: { earned: 0, total: 0 },
      input: { earned: 0, total: 0 },
      calc: { earned: 0, total: 0 },
    };
    const byLecture: Partial<Record<LectureId, { earned: number; total: number }>> = {};
    let totalEarned = 0;
    let totalPossible = 0;

    paper.sections.forEach((sec) => {
      sec.questions.forEach((q) => {
        const res = evaluateQuestion(q, answers[q.id]);
        totalEarned += res.earned;
        totalPossible += res.total;
        byCategory[sec.category].earned += res.earned;
        byCategory[sec.category].total += res.total;
        if (!byLecture[q.lectureId]) byLecture[q.lectureId] = { earned: 0, total: 0 };
        byLecture[q.lectureId]!.earned += res.earned;
        byLecture[q.lectureId]!.total += res.total;
        onQuestionGraded(q.id, res.isAllCorrect);
      });
    });

    const record: ExamScoreRecord = {
      id: `${Date.now()}`,
      mode: paper.mode,
      title: paper.title,
      date: new Date().toLocaleDateString('ja-JP'),
      earned: totalEarned,
      total: totalPossible,
      byCategory,
      byLecture,
    };
    setLatestRecord(record);
    setGraded(true);
    onRecordResult(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div style={{ ['--chapter-color' as string]: 'var(--theme-exam)' }}>
      <ChapterBanner
        numberLabel="MOCK EXAM"
        shortLabel="EX"
        title="模擬テスト・演習モード"
        subtitle="テスト対策PDFの大問4形式（用語選択・正誤○×・用語記述・計算）完全準拠！"
        sourceRef="計算機工学I（OD50）第07回〜第12回"
        themeColor="#dc2626"
        hasPredicted
      />

      <main className="container-wide" style={{ paddingTop: 36, paddingBottom: 48 }}>
        {!paper ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            {/* メイン模試 */}
            <div>
              <div className="section-heading">
                <span className="section-heading-eyebrow">Exam Modes</span>
                <h2>挑戦するモードを選ぶ</h2>
                <div className="section-heading-bar" />
              </div>

              <div className="auto-grid-cards">
                <button type="button" className="lecture-card" style={{ ['--card-color' as string]: '#dc2626' }} onClick={() => startExam('setA')}>
                  <div className="lecture-card-stripe" />
                  <span className="badge-predicted"><Flame size={12} /> 最優先おすすめ</span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>セットA：本番直前・予告問題</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    テスト対策例題と予告計算4問（27ms / opr=200 / Ph=0.9 / 24クロック・CPI 1.2）を完全収録！
                  </p>
                </button>

                <button type="button" className="lecture-card" style={{ ['--card-color' as string]: '#0284c7' }} onClick={() => startExam('setB')}>
                  <div className="lecture-card-stripe" />
                  <span className="badge-fast"><Target size={12} /> 実力総点検</span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>セットB：実戦応用・全回網羅</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    類題・応用問題（15.1ms / 29ms / opr=100 / 12ns / 250MIPS / 100命令等）で完全対策。
                  </p>
                </button>

                <button type="button" className="lecture-card" style={{ ['--card-color' as string]: '#0d9488' }} onClick={() => startExam('random')}>
                  <div className="lecture-card-stripe" />
                  <span className="badge-slow"><Shuffle size={12} /> 何度でも</span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>ランダム模擬テスト</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    全問題プールから大問4形式バランスで毎回ランダム出題します。
                  </p>
                </button>
              </div>
            </div>

            {/* 形式別ドリル & 苦手復習 */}
            <div className="card-hard">
              <h3 style={{ fontSize: '1.08rem', fontWeight: 900, marginBottom: 12 }}>出題形式別ドリル ＆ 苦手復習</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button type="button" className="btn btn-sm" onClick={() => startExam('drill_select')}>大問1：用語選択ドリル</button>
                <button type="button" className="btn btn-sm" onClick={() => startExam('drill_tf')}>大問2：正誤（○×）ドリル</button>
                <button type="button" className="btn btn-sm" onClick={() => startExam('drill_input')}>大問3：用語記述ドリル</button>
                <button type="button" className="btn btn-sm" onClick={() => startExam('drill_calc')}>大問4：計算問題ドリル</button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: '#fef2f2', borderColor: '#dc2626', color: '#b91c1c' }}
                  onClick={() => startExam('weak')}
                >
                  <Zap size={14} /> 苦手復習（{progress.wrongQuestionIds.length}問）
                </button>
              </div>
            </div>

            {/* 受験履歴 */}
            {progress.examHistory.length > 0 && (
              <div className="card">
                <h3 style={{ fontSize: '1rem', fontWeight: 900, marginBottom: 10 }}>最近の模擬テスト履歴</h3>
                <div className="term-table-scroll">
                  <table className="term-table" style={{ fontSize: '0.85rem' }}>
                    <thead>
                      <tr>
                        <th>日付</th>
                        <th>モード</th>
                        <th>得点</th>
                        <th>正答率</th>
                      </tr>
                    </thead>
                    <tbody>
                      {progress.examHistory.map((h) => (
                        <tr key={h.id}>
                          <td>{h.date}</td>
                          <td style={{ fontWeight: 800, minWidth: 150 }}>{h.title}</td>
                          <td className="mono">{h.earned} / {h.total}</td>
                          <td className="mono" style={{ fontWeight: 900 }}>
                            {h.total > 0 ? Math.round((h.earned / h.total) * 100) : 0}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* 試験ヘッダーバー */}
            <div className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900 }}>{paper.title}</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>{paper.description}</p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <span className="badge-fast">
                  <Clock size={14} /> {formatTime(elapsedSec)} / 目安{paper.recommendedMinutes}分
                </span>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setPickerState({ open: true, readOnly: true, onPick: null })}
                >
                  <BookOpen size={14} /> 公式用語群を確認
                </button>
                {graded && (
                  <>
                    <button type="button" className="btn btn-sm" onClick={handleEditExamAgain}>
                      <Edit3 size={14} /> 解答を修正
                    </button>
                    <button type="button" className="btn btn-sm" onClick={handleRetrySameExam}>
                      <RotateCcw size={14} /> 解き直す
                    </button>
                  </>
                )}
                <button type="button" className="btn btn-sm" onClick={() => setPaper(null)}>
                  <RefreshCw size={14} /> モード選択へ
                </button>
              </div>
            </div>

            {latestRecord && (
              <ExamResultReport
                record={latestRecord}
                onEditAgain={handleEditExamAgain}
                onRetrySame={handleRetrySameExam}
                onRetryNew={() => startExam(paper.mode)}
                onJumpLecture={(id) => onNavigate(`#/lecture/${id}`)}
              />
            )}

            {paper.sections.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                <p style={{ fontSize: '1.05rem', fontWeight: 800 }}>出題対象の問題がありません。</p>
                <button type="button" className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setPaper(null)}>
                  モード選択へ戻る
                </button>
              </div>
            ) : (
              paper.sections.map((sec) => (
                <section key={sec.category} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ borderBottom: '3px solid #0f172a', paddingBottom: 8 }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 900 }}>{sec.title}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>{sec.subtitle}</p>
                  </div>
                  {sec.questions.map((q) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      themeColor={LECTURE_MAP[q.lectureId].themeColor}
                      value={answers[q.id] ?? {}}
                      onChange={(next) => setAnswers((prev) => ({ ...prev, [q.id]: next }))}
                      gradedExternally={graded}
                      showLectureBadge
                      onOpenTermPicker={(cb) => setPickerState({ open: true, readOnly: false, onPick: cb })}
                    />
                  ))}
                </section>
              ))
            )}

            {!graded && paper.sections.length > 0 && (
              <div style={{ textAlign: 'center', marginTop: 12 }}>
                <button
                  type="button"
                  className="btn"
                  style={{ background: '#dc2626', color: '#fff', fontSize: '1.05rem', padding: '14px 36px' }}
                  onClick={handleGradeAll}
                >
                  <CheckSquare size={20} /> 全問を一括採点する
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <TermPickerModal
        open={pickerState.open}
        readOnly={pickerState.readOnly}
        onSelect={(term) => {
          if (pickerState.onPick) pickerState.onPick(term);
        }}
        onClose={() => setPickerState({ open: false, readOnly: false, onPick: null })}
      />
    </div>
  );
};
