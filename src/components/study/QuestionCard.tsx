import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Edit3, HelpCircle, RotateCcw, Star, XCircle } from 'lucide-react';
import { StudyQuestion } from '../../types/study';
import { checkNumericAnswer, checkTermAnswer } from '../../utils/answerChecker';
import { QuestionVisual } from './QuestionVisuals';

export interface QuestionAnswerValue {
  map?: Record<string, string>;
  boolMap?: Record<string, boolean>;
  choice?: string;
  eaMap?: Record<string, string>;
  dataMap?: Record<string, string>;
}

/** 1問の正誤を採点する共通関数（講義ページ・模擬テスト共用） */
export function evaluateQuestion(
  q: StudyQuestion,
  val: QuestionAnswerValue | undefined,
): { earned: number; total: number; isAllCorrect: boolean; details: Record<string, boolean> } {
  const details: Record<string, boolean> = {};
  let earned = 0;
  let total = 0;

  if (q.kind === 'cloze') {
    q.blanks.forEach((b) => {
      total += 1;
      const ok = checkTermAnswer(val?.map?.[b.key] ?? '', b.answer, b.accept);
      details[b.key] = ok;
      if (ok) earned += 1;
    });
  } else if (q.kind === 'term_select' || q.kind === 'term_input') {
    q.items.forEach((item) => {
      total += 1;
      const ok = checkTermAnswer(val?.map?.[item.key] ?? '', item.answer, item.accept);
      details[item.key] = ok;
      if (ok) earned += 1;
    });
  } else if (q.kind === 'tf') {
    q.items.forEach((item) => {
      total += 1;
      const userBool = val?.boolMap?.[item.key];
      const ok = userBool === item.answer;
      details[item.key] = ok;
      if (ok) earned += 1;
    });
  } else if (q.kind === 'choice') {
    total = 1;
    const ok = val?.choice === q.answer;
    details.choice = ok;
    if (ok) earned = 1;
  } else if (q.kind === 'calc') {
    q.fields.forEach((f) => {
      total += 1;
      const ok = checkNumericAnswer(val?.map?.[f.key] ?? '', f.answer, f.tolerance ?? 0.001);
      details[f.key] = ok;
      if (ok) earned += 1;
    });
  } else if (q.kind === 'addressing') {
    q.fields.forEach((f) => {
      total += 2;
      const eaUser = val?.eaMap?.[f.mode] ?? '';
      const eaOk = f.eaAnswer === 'なし'
        ? checkTermAnswer(eaUser, 'なし', ['無し', '-', 'ー', '不要'])
        : checkNumericAnswer(eaUser, Number(f.eaAnswer));
      const dataOk = checkNumericAnswer(val?.dataMap?.[f.mode] ?? '', Number(f.dataAnswer));
      details[`${f.mode}-ea`] = eaOk;
      details[`${f.mode}-data`] = dataOk;
      if (eaOk) earned += 1;
      if (dataOk) earned += 1;
    });
  }

  return { earned, total, isAllCorrect: total > 0 && earned === total, details };
}

interface QuestionCardProps {
  question: StudyQuestion;
  themeColor: string;
  value: QuestionAnswerValue;
  onChange: (next: QuestionAnswerValue) => void;
  /** 模擬テスト用：親から一括採点状態を受け取る */
  gradedExternally?: boolean;
  /** 講義ページ用：個別採点結果コールバック */
  onGraded?: (questionId: string, isCorrect: boolean) => void;
  /** 模擬テストの用語記述などで公式用語群ピッカーを開くボタン */
  onOpenTermPicker?: (onPick: (term: string) => void) => void;
  /** 結果画面などから該当回へジャンプする用 */
  showLectureBadge?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  themeColor,
  value,
  onChange,
  gradedExternally,
  onGraded,
  onOpenTermPicker,
  showLectureBadge,
}) => {
  const [localGraded, setLocalGraded] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const isGraded = gradedExternally ?? localGraded;
  const result = isGraded ? evaluateQuestion(question, value) : null;

  const setMap = (k: string, v: string) => onChange({ ...value, map: { ...(value.map ?? {}), [k]: v } });
  const setBool = (k: string, v: boolean) => onChange({ ...value, boolMap: { ...(value.boolMap ?? {}), [k]: v } });
  const setEa = (k: string, v: string) => onChange({ ...value, eaMap: { ...(value.eaMap ?? {}), [k]: v } });
  const setData = (k: string, v: string) => onChange({ ...value, dataMap: { ...(value.dataMap ?? {}), [k]: v } });

  const handleCheck = () => {
    setLocalGraded(true);
    setShowSolution(true);
    const res = evaluateQuestion(question, value);
    onGraded?.(question.id, res.isAllCorrect);
  };

  /** 入力内容を維持したまま未採点状態に戻して修正可能にする */
  const handleEditAgain = () => {
    setLocalGraded(false);
    setShowSolution(false);
  };

  /** 入力内容を全クリアして最初から解き直す */
  const handleResetAll = () => {
    onChange({});
    setLocalGraded(false);
    setShowSolution(false);
  };

  const stateClass = !isGraded ? '' : result?.isAllCorrect ? 'state-ok' : 'state-err';

  return (
    <article className={`quiz-card ${stateClass}`} style={{ ['--chapter-color' as string]: themeColor }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {showLectureBadge && (
            <span
              style={{
                fontSize: '0.74rem',
                fontWeight: 900,
                padding: '2px 8px',
                borderRadius: 6,
                background: '#0f172a',
                color: '#fff',
              }}
            >
              第{question.lectureId}回
            </span>
          )}
          <span
            style={{
              fontSize: '0.76rem',
              fontWeight: 900,
              padding: '2px 10px',
              borderRadius: 999,
              background: themeColor,
              color: '#fff',
            }}
          >
            {question.section} {question.label}
          </span>
          <h4 style={{ fontSize: '1.02rem', fontWeight: 900 }}>{question.title}</h4>
          {question.isPredicted && (
            <span className="badge-predicted">
              <Star size={12} fill="#b91c1c" /> 本番予告
            </span>
          )}
          {question.isExample && !question.isPredicted && (
            <span className="badge-example">テスト対策例題</span>
          )}
        </div>
        {question.source && (
          <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {question.source}
          </span>
        )}
      </div>

      <p style={{ fontSize: '0.94rem', color: 'var(--ink)', lineHeight: 1.7 }}>{question.prompt}</p>

      {question.condition && (
        <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
          ※条件：{question.condition}
        </p>
      )}

      {question.visualKey && <QuestionVisual visualKey={question.visualKey} />}

      {/* 穴埋め（cloze） */}
      {question.kind === 'cloze' && (
        <>
          <div className="word-bank">
            <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--ink-muted)', width: '100%' }}>
              ＜用語群＞
            </span>
            {question.wordBank.map((w) => (
              <span key={w} className="word-chip">{w}</span>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {question.passages.map((p, pIdx) => {
              const parts = p.split(/(\{\{[^}]+\}\})/g);
              return (
                <p key={pIdx} style={{ lineHeight: 2.1, fontSize: '0.93rem' }}>
                  {parts.map((part, idx) => {
                    const m = part.match(/^\{\{([^}]+)\}\}$/);
                    if (!m) return <React.Fragment key={idx}>{part}</React.Fragment>;
                    const bKey = m[1];
                    const blank = question.blanks.find((b) => b.key === bKey);
                    const ok = result?.details[bKey];
                    return (
                      <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, margin: '0 3px' }}>
                        <strong style={{ fontSize: '0.82rem', color: themeColor }}>({bKey})</strong>
                        <select
                          className="field-select"
                          style={{
                            padding: '3px 8px',
                            fontSize: '0.84rem',
                            borderColor: isGraded ? (ok ? '#10b981' : '#ef4444') : '#0f172a',
                            background: isGraded ? (ok ? '#d1fae5' : '#fee2e2') : '#fff',
                          }}
                          value={value.map?.[bKey] ?? ''}
                          onChange={(e) => setMap(bKey, e.target.value)}
                          disabled={isGraded}
                        >
                          <option value="">選択...</option>
                          {question.wordBank.map((w) => (
                            <option key={w} value={w}>{w}</option>
                          ))}
                        </select>
                        {isGraded && !ok && blank && (
                          <span style={{ fontSize: '0.78rem', color: '#b91c1c', fontWeight: 800 }}>
                            正:{blank.answer}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </p>
              );
            })}
          </div>
        </>
      )}

      {/* 用語選択リスト（term_select） */}
      {question.kind === 'term_select' && (
        <>
          <div className="word-bank">
            {question.wordBank.map((w) => (
              <span key={w} className="word-chip">{w}</span>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {question.items.map((item) => {
              const ok = result?.details[item.key];
              return (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#f8fafc',
                    border: `1.5px solid ${isGraded ? (ok ? '#10b981' : '#ef4444') : '#cbd5e1'}`,
                  }}
                >
                  <span style={{ flex: '1 1 200px', minWidth: 0, fontSize: '0.91rem' }}>
                    <strong style={{ color: themeColor }}>{item.key}</strong> {item.prompt}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, maxWidth: '100%' }}>
                    <select
                      className="field-select"
                      style={{ padding: '5px 10px', fontSize: '0.86rem', maxWidth: '100%' }}
                      value={value.map?.[item.key] ?? ''}
                      onChange={(e) => setMap(item.key, e.target.value)}
                      disabled={isGraded}
                    >
                      <option value="">用語を選択...</option>
                      {question.wordBank.map((w) => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                    {isGraded && !ok && (
                      <span style={{ fontSize: '0.78rem', color: '#b91c1c', fontWeight: 800 }}>正:{item.answer}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* 正誤（tf） */}
      {question.kind === 'tf' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {question.items.map((item) => {
            const cur = value.boolMap?.[item.key];
            const ok = result?.details[item.key];
            return (
              <div
                key={item.key}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: `1.5px solid ${isGraded ? (ok ? '#10b981' : '#ef4444') : '#cbd5e1'}`,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ flex: '1 1 200px', minWidth: 0, fontSize: '0.91rem' }}>
                    <strong style={{ color: themeColor }}>{item.key}.</strong> {item.statement}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{
                        minWidth: 48,
                        background: cur === true ? '#0ea5e9' : '#fff',
                        color: cur === true ? '#fff' : '#0f172a',
                      }}
                      onClick={() => setBool(item.key, true)}
                      disabled={isGraded}
                    >
                      ○
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{
                        minWidth: 48,
                        background: cur === false ? '#f59e0b' : '#fff',
                        color: cur === false ? '#fff' : '#0f172a',
                      }}
                      onClick={() => setBool(item.key, false)}
                      disabled={isGraded}
                    >
                      ×
                    </button>
                  </div>
                </div>
                {isGraded && (
                  <div style={{ marginTop: 6, fontSize: '0.82rem', color: ok ? '#047857' : '#b91c1c', fontWeight: 700 }}>
                    {ok ? '✓ 正解' : `✕ 正解は ${item.answer ? '○' : '×'}`}：{item.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 用語記述（term_input） */}
      {question.kind === 'term_input' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {question.items.map((item) => {
            const ok = result?.details[item.key];
            return (
              <div
                key={item.key}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: `1.5px solid ${isGraded ? (ok ? '#10b981' : '#ef4444') : '#cbd5e1'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: '0.91rem' }}>
                  <strong style={{ color: themeColor }}>{item.key}.</strong> {item.prompt}
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <input
                    type="text"
                    className="field-input"
                    style={{ flex: '1 1 160px', minWidth: 0, width: '100%', padding: '6px 10px', fontSize: '0.88rem' }}
                    placeholder="回答を入力..."
                    value={value.map?.[item.key] ?? ''}
                    onChange={(e) => setMap(item.key, e.target.value)}
                    disabled={isGraded}
                  />
                  {onOpenTermPicker && !isGraded && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onOpenTermPicker((term) => setMap(item.key, term))}
                    >
                      <BookOpen size={13} /> 用語群から選ぶ
                    </button>
                  )}
                  {isGraded && (
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: ok ? '#047857' : '#b91c1c' }}>
                      {ok ? '✓ 正解' : `✕ 正解: ${item.answer}`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4択（choice） */}
      {question.kind === 'choice' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {question.options.map((opt) => {
            const selected = value.choice === opt.key;
            const isAnswer = opt.key === question.answer;
            let bg = selected ? '#e0f2fe' : '#fff';
            let border = selected ? '#0284c7' : '#cbd5e1';
            if (isGraded) {
              if (isAnswer) {
                bg = '#d1fae5';
                border = '#10b981';
              } else if (selected && !isAnswer) {
                bg = '#fee2e2';
                border = '#ef4444';
              }
            }
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChange({ ...value, choice: opt.key })}
                disabled={isGraded}
                style={{
                  textAlign: 'left',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: `2px solid ${border}`,
                  background: bg,
                  fontSize: '0.9rem',
                  fontWeight: selected || (isGraded && isAnswer) ? 800 : 600,
                }}
              >
                <strong style={{ marginRight: 6 }}>{opt.key}</strong>
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* 計算（calc） */}
      {question.kind === 'calc' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {question.formulaNote && (
            <div style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', background: '#f1f5f9', padding: '6px 10px', borderRadius: 8 }}>
              公式：{question.formulaNote}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {question.fields.map((f) => {
              const ok = result?.details[f.key];
              return (
                <div key={f.key} className="field-group" style={{ minWidth: 160 }}>
                  <label>{f.label}</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input
                      type="text"
                      className="field-input"
                      style={{
                        width: 130,
                        borderColor: isGraded ? (ok ? '#10b981' : '#ef4444') : '#0f172a',
                      }}
                      placeholder={f.placeholder ?? '数値を入力'}
                      value={value.map?.[f.key] ?? ''}
                      onChange={(e) => setMap(f.key, e.target.value)}
                      disabled={isGraded}
                    />
                    {f.unit && <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{f.unit}</span>}
                  </div>
                  {isGraded && (
                    <span style={{ fontSize: '0.78rem', fontWeight: 800, color: ok ? '#047857' : '#b91c1c' }}>
                      {ok ? '✓ 正解' : `✕ 正解: ${f.answer}${f.unit ?? ''}`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* アドレッシング5方式（addressing） */}
      {question.kind === 'addressing' && (
        <div className="addressing-quiz-grid">
          {/* スマホ専用：上部にコンパクトな主記憶メモリ表グリッド */}
          <div className="addressing-mem-mobile" style={{ border: '2px solid #0f172a', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
            <div style={{ background: '#0f172a', color: '#fff', fontSize: '0.75rem', fontWeight: 800, padding: '5px 10px', textAlign: 'center' }}>
              主記憶メモリ表（アドレス：内容）
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1, background: '#cbd5e1' }}>
              {question.memory.map((m) => (
                <div key={m.address} style={{ background: '#fff', padding: '5px 6px', textAlign: 'center', fontSize: '0.78rem' }}>
                  <span className="mono" style={{ fontWeight: 700, color: '#475569' }}>{m.address}:</span>{' '}
                  <span className="mono" style={{ fontWeight: 900, color: '#0369a1' }}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.8rem', fontWeight: 800 }}>
              <span className="badge-fast">opr1 = {question.opr}</span>
              <span className="badge-slow">基底レジスタ = {question.baseReg}</span>
              <span className="badge-slow">PC = {question.pc}</span>
            </div>
            <div className="term-table-scroll">
              <table className="term-table" style={{ fontSize: '0.84rem' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '8px 6px' }}>方式</th>
                    <th style={{ padding: '8px 6px' }}>実効アドレス</th>
                    <th style={{ padding: '8px 6px' }}>対象データ</th>
                  </tr>
                </thead>
                <tbody>
                  {question.fields.map((f) => {
                    const eaOk = result?.details[`${f.mode}-ea`];
                    const dOk = result?.details[`${f.mode}-data`];
                    return (
                      <tr key={f.mode}>
                        <td style={{ fontWeight: 900, whiteSpace: 'nowrap', padding: '8px 6px' }}>{f.label}</td>
                        <td style={{ padding: '6px' }}>
                          <input
                            type="text"
                            className="field-input"
                            style={{
                              width: '100%',
                              minWidth: 68,
                              maxWidth: 110,
                              padding: '5px 7px',
                              fontSize: '0.84rem',
                              borderColor: isGraded ? (eaOk ? '#10b981' : '#ef4444') : '#0f172a',
                            }}
                            placeholder={f.mode === 'immediate' ? 'なし' : '番地'}
                            value={value.eaMap?.[f.mode] ?? ''}
                            onChange={(e) => setEa(f.mode, e.target.value)}
                            disabled={isGraded}
                          />
                          {isGraded && !eaOk && (
                            <div style={{ fontSize: '0.73rem', color: '#b91c1c', fontWeight: 800 }}>正:{f.eaAnswer}</div>
                          )}
                        </td>
                        <td style={{ padding: '6px' }}>
                          <input
                            type="text"
                            className="field-input"
                            style={{
                              width: '100%',
                              minWidth: 68,
                              maxWidth: 110,
                              padding: '5px 7px',
                              fontSize: '0.84rem',
                              borderColor: isGraded ? (dOk ? '#10b981' : '#ef4444') : '#0f172a',
                            }}
                            placeholder="値"
                            value={value.dataMap?.[f.mode] ?? ''}
                            onChange={(e) => setData(f.mode, e.target.value)}
                            disabled={isGraded}
                          />
                          {isGraded && !dOk && (
                            <div style={{ fontSize: '0.73rem', color: '#b91c1c', fontWeight: 800 }}>正:{f.dataAnswer}</div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* PC専用：右側に縦型の主記憶メモリ表 */}
          <div className="addressing-mem-desktop" style={{ border: '2px solid #0f172a', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
            <div style={{ background: '#0f172a', color: '#fff', fontSize: '0.76rem', fontWeight: 800, padding: '5px 10px', textAlign: 'center' }}>
              主記憶メモリ表
            </div>
            <table className="term-table" style={{ fontSize: '0.82rem' }}>
              <thead>
                <tr>
                  <th>アドレス</th>
                  <th>内容</th>
                </tr>
              </thead>
              <tbody>
                {question.memory.map((m) => (
                  <tr key={m.address}>
                    <td className="mono" style={{ fontWeight: 700, padding: '5px 10px' }}>{m.address}</td>
                    <td className="mono" style={{ fontWeight: 900, padding: '5px 10px', color: '#0369a1' }}>{m.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 個別採点ボタン（講義ページ用：答え合わせ後に修正・リセット可能） */}
      {gradedExternally === undefined && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {!isGraded ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={handleCheck}>
              答え合わせ
            </button>
          ) : (
            <>
              <button type="button" className="btn btn-sm" onClick={handleEditAgain}>
                <Edit3 size={14} /> 入力を直す
              </button>
              <button type="button" className="btn btn-sm" onClick={handleResetAll}>
                <RotateCcw size={14} /> 最初から解き直す
              </button>
            </>
          )}
          <button type="button" className="btn btn-sm" onClick={() => setShowSolution((s) => !s)}>
            <HelpCircle size={14} /> {showSolution ? '解説を隠す' : '解説・途中式を見る'}
          </button>
          {result && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontWeight: 900,
                fontSize: '0.88rem',
                color: result.isAllCorrect ? '#047857' : '#b91c1c',
              }}
            >
              {result.isAllCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {result.earned} / {result.total} 正解
            </span>
          )}
        </div>
      )}

      {(showSolution || isGraded) && (
        <div className="explanation-box anim-pop">
          <strong style={{ color: themeColor }}>解説・途中式</strong>
          {(question.kind === 'calc' || question.kind === 'addressing') &&
            question.steps.map((s, idx) => (
              <div key={idx} className="mono" style={{ fontSize: '0.84rem' }}>{s}</div>
            ))}
          {question.explanation.map((e, idx) => (
            <p key={idx} style={{ fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>{e}</p>
          ))}
        </div>
      )}
    </article>
  );
};
