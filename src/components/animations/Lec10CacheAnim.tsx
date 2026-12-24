import React, { useState } from 'react';
import { calcCacheEffectiveTime, calcCacheHitRate } from '../../utils/answerChecker';

/** 第10回アニメーション：キャッシュ実効アクセス時間/ヒット率逆算 ＋ メモリインタリーブ ＋ FIFO vs LRU ＋ 書込み比較 */
export const Lec10CacheAnim: React.FC = () => {
  const [tab, setTab] = useState<'cache' | 'interleave' | 'policy'>('cache');
  const [calcMode, setCalcMode] = useState<'findPh' | 'findTe'>('findPh');
  const [tc, setTc] = useState(10);
  const [tm, setTm] = useState(60);
  const [teInput, setTeInput] = useState(15);
  const [phInput, setPhInput] = useState(0.9);

  // 追い出しシミュレーション（容量3枠）
  const [evictAlgo, setEvictAlgo] = useState<'LRU' | 'FIFO'>('LRU');
  const [writeMode, setWriteMode] = useState<'through' | 'back'>('back');

  const computedPh = calcCacheHitRate(teInput, tc, tm);
  const computedTe = calcCacheEffectiveTime(phInput, tc, tm);
  const displayPh = calcMode === 'findPh' ? (computedPh ?? 0) : phInput;
  const displayTe = calcMode === 'findPh' ? teInput : computedTe;

  // 簡易追い出しシーケンス例（A→B→C→A→D）
  const evictionTrace =
    evictAlgo === 'LRU'
      ? {
          target: 'B',
          reason: 'Aは直前に再アクセスされたので残し、最も長く使われていない B を追い出す！',
          slotsAfter: ['A（最新）', 'C', 'D（新規）'],
        }
      : {
          target: 'A',
          reason: '再アクセスされても、最初にキャッシュへ入った（滞在が最長の）A を追い出す！',
          slotsAfter: ['B', 'C', 'D（新規）'],
        };

  return (
    <div className="sim-panel">
      <div className="sim-header">
        <div>
          <h3 style={{ fontSize: '1.12rem', fontWeight: 900 }}>インタラクティブ図解：キャッシュ＆メモリ高速化</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            本番予告のヒット率逆算（0.9）からインタリーブ・LRU/FIFO・ライトバックまで体験！
          </p>
        </div>
        <div className="sim-tabs">
          <button type="button" className={`sim-tab ${tab === 'cache' ? 'active' : ''}`} onClick={() => setTab('cache')}>
            キャッシュ計算
          </button>
          <button type="button" className={`sim-tab ${tab === 'interleave' ? 'active' : ''}`} onClick={() => setTab('interleave')}>
            メモリインタリーブ
          </button>
          <button type="button" className={`sim-tab ${tab === 'policy' ? 'active' : ''}`} onClick={() => setTab('policy')}>
            追い出し＆書込み
          </button>
        </div>
      </div>

      {tab === 'cache' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                borderColor: '#dc2626',
                color: '#b91c1c',
                background: '#fef2f2',
              }}
              onClick={() => { setCalcMode('findPh'); setTc(10); setTm(60); setTeInput(15); }}
            >
              ★本番予告 問6（Ph = 0.9）
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => { setCalcMode('findTe'); setTc(10); setTm(50); setPhInput(0.95); }}
            >
              練習3（Te = 12 ns）
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setCalcMode((m) => (m === 'findPh' ? 'findTe' : 'findPh'))}
            >
              モード切替：{calcMode === 'findPh' ? 'ヒット率逆算 → 実効時間' : '実効時間 → ヒット率逆算'}
            </button>
          </div>

          <div className="sim-controls">
            <div className="field-group">
              <label>キャッシュ Tc (ns)</label>
              <input type="number" className="field-input" style={{ width: 100 }} min={1} value={tc} onChange={(e) => setTc(Math.max(1, Number(e.target.value)))} />
            </div>
            <div className="field-group">
              <label>主記憶 Tm (ns)</label>
              <input type="number" className="field-input" style={{ width: 100 }} min={1} value={tm} onChange={(e) => setTm(Math.max(1, Number(e.target.value)))} />
            </div>
            {calcMode === 'findPh' ? (
              <div className="field-group">
                <label>実効アクセス時間 Te (ns)</label>
                <input type="number" className="field-input" style={{ width: 120 }} value={teInput} onChange={(e) => setTeInput(Number(e.target.value))} />
              </div>
            ) : (
              <div className="field-group">
                <label>ヒット率 Ph：{phInput.toFixed(2)}</label>
                <input type="range" min={0} max={1} step={0.05} value={phInput} onChange={(e) => setPhInput(Number(e.target.value))} />
              </div>
            )}
          </div>

          {/* 経路アニメーションSVG */}
          <div>
            <div className="svg-scroll-hint">← 横にスクロールできます →</div>
            <div className="svg-scroll-wrap">
              <svg viewBox="0 0 640 120" width="100%" style={{ minWidth: 480, display: 'block', background: '#f8fafc', borderRadius: 12, border: '1.5px solid #cbd5e1' }}>
                <rect x="20" y="34" width="100" height="52" rx="10" fill="#0f172a" />
                <text x="70" y="65" textAnchor="middle" fill="#fff" fontWeight="900" fontSize="14">CPU</text>

                <rect x="220" y="16" width="150" height="44" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
                <text x="295" y="36" textAnchor="middle" fill="#0369a1" fontWeight="900" fontSize="12">キャッシュ (Tc={tc}ns)</text>
                <text x="295" y="52" textAnchor="middle" fill="#0284c7" fontWeight="800" fontSize="10.5">
                  ヒット率 {(Math.max(0, Math.min(1, displayPh)) * 100).toFixed(0)}%
                </text>

                <rect x="440" y="58" width="176" height="46" rx="10" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
                <text x="528" y="79" textAnchor="middle" fill="#b45309" fontWeight="900" fontSize="12">主記憶 (Tm={tm}ns)</text>
                <text x="528" y="95" textAnchor="middle" fill="#d97706" fontWeight="800" fontSize="10.5">
                  ミス率 {(Math.max(0, Math.min(1, 1 - displayPh)) * 100).toFixed(0)}%
                </text>

                <path d="M120,48 L218,38" stroke="#0284c7" strokeWidth="3.5" fill="none" className="anim-dash-fast" />
                <path d="M120,72 L438,82" stroke="#f59e0b" strokeWidth="3" fill="none" className="anim-dash" />
              </svg>
            </div>
          </div>

          <div className="decomp-box">
            <div className="decomp-hero">
              <span className="decomp-watermark" style={{ left: 16, color: '#0ea5e9' }}>HIT</span>
              <span className="decomp-watermark" style={{ right: 16, color: '#f59e0b' }}>MISS</span>
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-muted)' }}>
                  {calcMode === 'findPh' ? '求めるキャッシュのヒット率 Ph' : '求める実効アクセス時間 Te'}
                </div>
                <div style={{ fontSize: '2.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)' }}>
                  {calcMode === 'findPh'
                    ? computedPh === null
                      ? '計算不可'
                      : `${computedPh.toFixed(3).replace(/\.?0+$/, '')}（${(computedPh * 100).toFixed(1)}%）`
                    : `${computedTe.toFixed(2).replace(/\.00$/, '')} ns`}
                </div>
              </div>
            </div>
            <div className="decomp-band-fast">
              <strong>公式代入：</strong>
              <span className="mono">
                Te = Ph × Tc + (1 − Ph) × Tm → {displayTe.toFixed(2).replace(/\.00$/, '')} = {displayPh.toFixed(2)}×{tc} + {(1 - displayPh).toFixed(2)}×{tm}
              </span>
            </div>
            <div className="decomp-band-slow">
              <strong>内訳（期待値）：</strong>
              <span className="mono">
                ヒット分 {(displayPh * tc).toFixed(2).replace(/\.00$/, '')} ns ＋ ミス分 {((1 - displayPh) * tm).toFixed(2).replace(/\.00$/, '')} ns ＝ {displayTe.toFixed(2).replace(/\.00$/, '')} ns
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'interleave' && (
        <div className="auto-grid-cards">
          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 14, background: '#fff7ed' }}>
            <strong style={{ color: '#c2410c' }}>通常アクセス（1バンク・逐次）</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 3, marginTop: 10 }}>
              {[0, 0, 1, 1, 2, 2, 3, 3].map((v, i) => (
                <div
                  key={i}
                  style={{
                    height: 30,
                    borderRadius: 5,
                    background: i % 2 === 0 ? '#f97316' : '#fdba74',
                    color: '#fff',
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {i % 2 === 0 ? `B${v}` : '待'}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.8rem', marginTop: 8, color: '#9a3412' }}>前の読出しと後処理が終わるまで次へ進めない。</p>
          </div>

          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 14, background: '#e0f2fe' }}>
            <strong style={{ color: '#0369a1' }}>メモリインタリーブ（4バンク並列）</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10 }}>
              {[0, 1, 2, 3].map((bank) => (
                <div key={bank} style={{ display: 'grid', gridTemplateColumns: '50px repeat(6, 1fr)', gap: 3, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 900 }}>バンク{bank}</span>
                  {[0, 1, 2, 3, 4, 5].map((t) => (
                    <div
                      key={t}
                      style={{
                        height: 20,
                        borderRadius: 4,
                        background: t === bank || t === bank + 1 ? '#0284c7' : '#e2e8f0',
                        color: '#fff',
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {t === bank ? '読' : t === bank + 1 ? '出' : ''}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.8rem', marginTop: 8, color: '#0c4a6e' }}>
              複数バンクへ<strong>交互にアクセス</strong>することで待ち時間を大幅短縮（空間的参照局所性を活用）！
            </p>
          </div>
        </div>
      )}

      {tab === 'policy' && (
        <div className="auto-grid-cards">
          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 14, background: '#f8fafc' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <strong>追い出し方式（A→B→C→A→新D）</strong>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className={`sim-tab ${evictAlgo === 'LRU' ? 'active' : ''}`} onClick={() => setEvictAlgo('LRU')}>LRU</button>
                <button type="button" className={`sim-tab ${evictAlgo === 'FIFO' ? 'active' : ''}`} onClick={() => setEvictAlgo('FIFO')}>FIFO</button>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {evictionTrace.slotsAfter.map((s) => (
                <div key={s} style={{ flex: '1 1 70px', textAlign: 'center', padding: '10px 6px', borderRadius: 8, border: '2px solid #0f172a', background: '#fff', fontWeight: 900, fontSize: '0.8rem' }}>
                  {s}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              追い出し対象：<strong style={{ color: '#dc2626' }}>{evictionTrace.target}</strong> — {evictionTrace.reason}
            </p>
          </div>

          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 14, background: '#f8fafc' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <strong>書込み方式の比較</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                <button type="button" className={`sim-tab ${writeMode === 'back' ? 'active' : ''}`} onClick={() => setWriteMode('back')}>ライトバック</button>
                <button type="button" className={`sim-tab ${writeMode === 'through' ? 'active' : ''}`} onClick={() => setWriteMode('through')}>ライトスルー</button>
              </div>
            </div>
            {writeMode === 'back' ? (
              <div className="decomp-band-fast" style={{ borderRadius: 8, border: '1.5px solid #38bdf8' }}>
                <strong>ライトバック（現在の主流・高速）</strong>
                <p style={{ fontSize: '0.82rem', marginTop: 4 }}>
                  書込み時はキャッシュだけ更新し、<strong>追い出されるときに</strong>まとめて主記憶を更新する。
                </p>
              </div>
            ) : (
              <div className="decomp-band-slow" style={{ borderRadius: 8, border: '1.5px solid #fbbf24' }}>
                <strong>ライトスルー（制御容易・低速）</strong>
                <p style={{ fontSize: '0.82rem', marginTop: 4 }}>
                  キャッシュへの書込みと<strong>同時に</strong>毎回主記憶も更新する。一貫性は保ちやすいが遅い。
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
