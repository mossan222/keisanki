import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardCheck, Search, Sparkles, Star } from 'lucide-react';
import { HeroIsometricVisual } from '../components/animations/HeroIsometricVisual';
import { RingNoteBox } from '../components/layout/RingNoteBox';
import { OFFICIAL_GLOSSARY } from '../data/glossary';
import { LECTURES } from '../data/lectures';
import { StudyProgress } from '../types/study';

interface HomePageProps {
  progress: StudyProgress;
  onNavigate: (hash: string) => void;
}

/** TOPページ（ヒーロー＋出題傾向ガイド＋全6回カード＋模擬テスト導線＋公式用語群検索） */
export const HomePage: React.FC<HomePageProps> = ({ progress, onNavigate }) => {
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryCat, setGlossaryCat] = useState<'all' | 'eng' | 'katakana' | 'kanji_num'>('all');

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return OFFICIAL_GLOSSARY.filter((g) => {
      if (glossaryCat !== 'all' && g.category !== glossaryCat) return false;
      if (!q) return true;
      return g.term.toLowerCase().includes(q) || g.shortDef.toLowerCase().includes(q);
    });
  }, [glossaryQuery, glossaryCat]);

  return (
    <div>
      {/* ヒーローセクション */}
      <section className="hero-section">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span className="badge-fast">計算機工学I（OD50）</span>
            <span className="badge-slow">第07回〜第12回 完全対応</span>
          </div>

          <h1 style={{ fontSize: 'clamp(2.1rem, 5vw, 3.2rem)', fontWeight: 900, lineHeight: 1.15 }}>
            動かして覚える
            <br />
            <span style={{ color: '#0284c7' }}>計算機工学I</span> テスト対策
          </h1>

          <p style={{ fontSize: '1rem', color: 'var(--ink-secondary)', lineHeight: 1.8 }}>
            方眼ノートのように整理された全6回の要点と、
            <span className="badge-fast" style={{ margin: '0 4px' }}>高速・制御・アドレス</span>
            <span className="badge-slow" style={{ margin: '0 4px' }}>データ・補助記憶</span>
            の色分けアニメーションで、本番の計算問題・用語問題・○×問題をまとめて突破しよう。
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
            <button
              type="button"
              className="btn"
              style={{ background: '#dc2626', color: '#fff', padding: '12px 24px' }}
              onClick={() => onNavigate('#/mock-exam')}
            >
              <ClipboardCheck size={18} /> 模擬テストに挑戦する
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '12px 22px' }}
              onClick={() => onNavigate('#/lecture/07')}
            >
              第07回から学習する <ArrowRight size={17} />
            </button>
          </div>

          <div style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--ink-muted)' }}>
            進捗：{progress.completedLectures.length} / {LECTURES.length} 回完了 ／ 苦手リスト：{progress.wrongQuestionIds.length} 問
          </div>
        </div>

        <HeroIsometricVisual />
      </section>

      {/* テストの出題傾向（テスト対策PDF準拠） */}
      <section className="container-wide" style={{ marginTop: 28, marginBottom: 56 }}>
        <RingNoteBox title="テストの出題傾向（テスト対策資料 p.2 準拠）" icon={<Sparkles size={16} />} themeColor="#1e293b">
          <p style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)', marginBottom: 14 }}>
            大問は以下の<strong>4形式</strong>で出題されます。全体的に「用語と特徴」「授業で扱った計算問題」を確実に解けるようにしておきましょう。
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 12 }}>
            {[
              { no: '大問1', title: '用語選択問題', desc: '文章中の空欄穴埋め＆文章が示す用語を公式＜用語群＞から選択' },
              { no: '大問2', title: '正誤選択問題（○×）', desc: '用語の入れ替え・定義の誤りを見抜く（2レベル+TLB等）' },
              { no: '大問3', title: '用語記述問題', desc: '5大機能・規格・ハザード名などを正確に記述' },
              { no: '大問4', title: '計算問題', desc: '磁気ディスク27ms／アドレッシング／ヒット率0.9／CPI 1.2' },
            ].map((item) => (
              <div key={item.no} style={{ padding: 12, borderRadius: 10, background: '#f8fafc', border: '1.5px solid #cbd5e1' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 900, color: '#dc2626' }}>{item.no}</span>
                <div style={{ fontWeight: 900, fontSize: '0.95rem', marginTop: 2 }}>{item.title}</div>
                <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 4 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </RingNoteBox>
      </section>

      {/* 各回チャプターカード */}
      <section className="container-wide" style={{ marginBottom: 60 }}>
        <div className="section-heading">
          <span className="section-heading-eyebrow">Chapters 07 – 12</span>
          <h2>各回の学習＆アニメーション</h2>
          <div className="section-heading-bar" />
          <p>★マークの回は、期末テストで同じ数値で出題されると予告された計算問題を含みます。</p>
        </div>

        <div className="chapter-grid">
          {LECTURES.map((lec) => {
            const isDone = progress.completedLectures.includes(lec.id);
            return (
              <button
                key={lec.id}
                type="button"
                className="lecture-card"
                style={{ ['--card-color' as string]: lec.themeColor }}
                onClick={() => onNavigate(`#/lecture/${lec.id}`)}
              >
                <div className="lecture-card-stripe" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '0.88rem', color: lec.themeColor }}>
                    {lec.numberLabel}
                  </span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    {lec.hasPredicted && (
                      <span className="badge-predicted" style={{ fontSize: '0.7rem', padding: '1px 7px' }}>
                        <Star size={11} fill="#b91c1c" /> 本番予告
                      </span>
                    )}
                    {isDone && <CheckCircle2 size={18} color="#10b981" />}
                  </div>
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>{lec.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', flex: 1 }}>{lec.subtitle}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', fontWeight: 800, color: lec.themeColor, paddingTop: 6, borderTop: '1px dashed #cbd5e1', width: '100%' }}>
                  <span>問題 {lec.questions.length} 問 / 暗記表 {lec.tables.length} つ</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>学習する <ArrowRight size={14} /></span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 公式＜用語群81語＞クイック辞典 */}
      <section className="container-wide" style={{ marginBottom: 40 }}>
        <div className="section-heading">
          <span className="section-heading-eyebrow">Official Glossary</span>
          <h2>公式＜用語群＞81語 クイック検索</h2>
          <div className="section-heading-bar" style={{ background: '#f97316' }} />
          <p>テスト対策PDF p.3 の用語群をすべて収録。検索して直前にサッと意味を確認できます。</p>
        </div>

        <div className="sim-panel">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 0 }}>
              <Search size={16} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
              <input
                type="text"
                className="field-input"
                style={{ width: '100%', paddingLeft: 34 }}
                placeholder="例：DRAM、ライトバック、TLB、ハザード..."
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
              />
            </div>
            <div className="sim-tabs">
              {([
                ['all', `すべて (${OFFICIAL_GLOSSARY.length})`],
                ['eng', '英字'],
                ['katakana', 'カタカナ'],
                ['kanji_num', '漢字・数字'],
              ] as const).map(([key, label]) => (
                <button key={key} type="button" className={`sim-tab ${glossaryCat === key ? 'active' : ''}`} onClick={() => setGlossaryCat(key)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 210px), 1fr))', gap: 8, maxHeight: 360, overflowY: 'auto' }}>
            {filteredGlossary.map((g) => (
              <div
                key={g.term}
                style={{
                  padding: '9px 11px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1.5px solid #e2e8f0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.86rem' }}>{g.term}</strong>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#64748b' }}>
                    {g.lectureIds.map((id) => `第${id}回`).join('・')}
                  </span>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)', marginTop: 3, lineHeight: 1.5 }}>
                  {g.shortDef}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
