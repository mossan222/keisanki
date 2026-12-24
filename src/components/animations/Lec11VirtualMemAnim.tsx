import React, { useState } from 'react';

/** 第11回アニメーション：仮想メモリ変換3シナリオ ＋ フラグメンテーション比較 ＋ 1/2レベルページテーブル図 */
export const Lec11VirtualMemAnim: React.FC = () => {
  const [tab, setTab] = useState<'tlb' | 'frag' | 'level'>('tlb');
  const [scenario, setScenario] = useState<'tlb_hit' | 'tlb_miss' | 'page_fault'>('tlb_hit');

  const scText = {
    tlb_hit: { label: '① TLBヒット（最速）', desc: 'MMU内のキャッシュ（TLB）に該当ページ変換がヒット！主記憶のページテーブルを見に行かず即物理アドレスへ変換。', color: '#10b981' },
    tlb_miss: { label: '② TLBミス → テーブル参照', desc: 'TLBになかったので主記憶上のページテーブルを参照。ページが実メモリ上にあり変換成功（TLBも更新）。', color: '#0284c7' },
    page_fault: { label: '③ ページフォルト発生！', desc: '必要なページが主記憶に無い！MMUがOSへ通知し、必要なら既存ページを追い出して補助記憶から転送する。', color: '#ef4444' },
  };
  const activeSc = scText[scenario];

  return (
    <div className="sim-panel">
      <div className="sim-header">
        <div>
          <h3 style={{ fontSize: '1.12rem', fontWeight: 900 }}>インタラクティブ図解：仮想メモリとブロック分割</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            TLBの役割・ページフォルト・2種のフラグメンテーションを目でしっかり区別しよう！
          </p>
        </div>
        <div className="sim-tabs">
          <button type="button" className={`sim-tab ${tab === 'tlb' ? 'active' : ''}`} onClick={() => setTab('tlb')}>
            TLB & ページフォルト
          </button>
          <button type="button" className={`sim-tab ${tab === 'frag' ? 'active' : ''}`} onClick={() => setTab('frag')}>
            断片化の比較
          </button>
          <button type="button" className={`sim-tab ${tab === 'level' ? 'active' : ''}`} onClick={() => setTab('level')}>
            1 vs 2レベル
          </button>
        </div>
      </div>

      {tab === 'tlb' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className={`sim-tab ${scenario === 'tlb_hit' ? 'active' : ''}`} onClick={() => setScenario('tlb_hit')}>① TLBヒット</button>
            <button type="button" className={`sim-tab ${scenario === 'tlb_miss' ? 'active' : ''}`} onClick={() => setScenario('tlb_miss')}>② TLBミス</button>
            <button type="button" className={`sim-tab ${scenario === 'page_fault' ? 'active' : ''}`} onClick={() => setScenario('page_fault')}>③ ページフォルト</button>
          </div>

          <div>
            <div className="svg-scroll-hint">← 横にスクロールできます →</div>
            <div className="svg-scroll-wrap">
              <svg viewBox="0 0 660 165" width="100%" style={{ minWidth: 520, display: 'block', background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: 12 }}>
                <rect x="16" y="38" width="120" height="58" rx="8" fill="#e0e7ff" stroke="#0f172a" strokeWidth="2.5" />
                <text x="76" y="62" textAnchor="middle" fontSize="11.5" fontWeight="900">論理アドレス</text>
                <text x="76" y="80" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4338ca">ページ番号＋オフセット</text>

                <rect x="176" y="20" width="120" height="62" rx="8" fill={scenario === 'tlb_hit' ? '#10b981' : '#e0f2fe'} stroke="#0f172a" strokeWidth="2.5" />
                <text x="236" y="45" textAnchor="middle" fontSize="12" fontWeight="900" fill={scenario === 'tlb_hit' ? '#fff' : '#0369a1'}>MMU内 TLB</text>
                <text x="236" y="63" textAnchor="middle" fontSize="10" fontWeight="700" fill={scenario === 'tlb_hit' ? '#ecfdf5' : '#0284c7'}>高速キャッシュ</text>

                <rect x="336" y="86" width="140" height="58" rx="8" fill={scenario === 'tlb_miss' ? '#0284c7' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
                <text x="406" y="110" textAnchor="middle" fontSize="12" fontWeight="900" fill={scenario === 'tlb_miss' ? '#fff' : '#0f172a'}>ページテーブル</text>
                <text x="406" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill={scenario === 'tlb_miss' ? '#e0f2fe' : '#64748b'}>主記憶上に配置</text>

                <rect x="514" y="20" width="130" height="58" rx="8" fill={scenario === 'page_fault' ? '#fee2e2' : '#d1fae5'} stroke="#0f172a" strokeWidth="2.5" />
                <text x="579" y="44" textAnchor="middle" fontSize="11.5" fontWeight="900">物理アドレス</text>
                <text x="579" y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill={scenario === 'page_fault' ? '#b91c1c' : '#047857'}>
                  {scenario === 'page_fault' ? '主記憶に無い！' : '実メモリへアクセス'}
                </text>

                <rect x="514" y="96" width="130" height="52" rx="8" fill={scenario === 'page_fault' ? '#ef4444' : '#fef3c7'} stroke="#0f172a" strokeWidth="2.5" />
                <text x="579" y="119" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={scenario === 'page_fault' ? '#fff' : '#92400e'}>仮想メモリ</text>
                <text x="579" y="135" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={scenario === 'page_fault' ? '#fef2f2' : '#b45309'}>補助記憶（低速）</text>

                <line x1="136" y1="62" x2="176" y2="52" stroke="#0f172a" strokeWidth="3" className="anim-dash-fast" />
                {scenario === 'tlb_hit' && (
                  <line x1="296" y1="48" x2="514" y2="48" stroke="#10b981" strokeWidth="4" className="anim-dash-fast" />
                )}
                {scenario === 'tlb_miss' && (
                  <>
                    <line x1="260" y1="82" x2="336" y2="112" stroke="#0284c7" strokeWidth="3.5" className="anim-dash-fast" />
                    <line x1="476" y1="100" x2="514" y2="58" stroke="#0284c7" strokeWidth="3.5" className="anim-dash-fast" />
                  </>
                )}
                {scenario === 'page_fault' && (
                  <>
                    <line x1="260" y1="82" x2="336" y2="112" stroke="#ef4444" strokeWidth="3" className="anim-dash-fast" />
                    <line x1="476" y1="120" x2="514" y2="120" stroke="#ef4444" strokeWidth="4" className="anim-dash-fast" />
                    <line x1="579" y1="96" x2="579" y2="78" stroke="#f59e0b" strokeWidth="4" className="anim-dash-fast" />
                  </>
                )}
              </svg>
            </div>
          </div>

          <div style={{ padding: '12px 14px', borderRadius: 10, background: '#f8fafc', borderLeft: `5px solid ${activeSc.color}`, fontSize: '0.9rem' }}>
            <strong style={{ color: activeSc.color }}>{activeSc.label}</strong>
            <p style={{ marginTop: 4, color: 'var(--ink-secondary)' }}>{activeSc.desc}</p>
          </div>
        </div>
      )}

      {tab === 'frag' && (
        <div className="auto-grid-cards">
          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 14, background: '#e0e7ff' }}>
            <strong style={{ color: '#312e81' }}>ページング方式（固定長・現在の主流）</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 10 }}>
              {[85, 65, 90].map((pct, i) => (
                <div key={i} style={{ height: 64, background: '#fecaca', border: '2px solid #0f172a', borderRadius: 6, display: 'flex', alignItems: 'flex-end', overflow: 'hidden', position: 'relative' }}>
                  <div style={{ width: '100%', height: `${pct}%`, background: '#4338ca', color: '#fff', fontSize: '0.68rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    P{i + 1}
                  </div>
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.82rem', marginTop: 8, color: '#312e81' }}>
              赤い部分が<strong>インターナルフラグメンテーション</strong>（固定枠の<strong>内側</strong>の余り）。
            </p>
          </div>

          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 14, background: '#fef3c7' }}>
            <strong style={{ color: '#92400e' }}>セグメンテーション方式（可変長）</strong>
            <div style={{ display: 'flex', gap: 4, height: 64, marginTop: 10, padding: 4, background: '#fff', border: '2px solid #0f172a', borderRadius: 6 }}>
              <div style={{ width: '28%', background: '#ea580c', color: '#fff', fontWeight: 800, fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}>S1</div>
              <div style={{ width: '14%', background: '#fecaca', border: '1.5px dashed #dc2626', borderRadius: 4 }} title="外側の隙間" />
              <div style={{ width: '38%', background: '#d97706', color: '#fff', fontWeight: 800, fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}>S2</div>
              <div style={{ width: '20%', background: '#fecaca', border: '1.5px dashed #dc2626', borderRadius: 4 }} title="外側の隙間" />
            </div>
            <p style={{ fontSize: '0.82rem', marginTop: 8, color: '#92400e' }}>
              赤い隙間が<strong>エクスターナルフラグメンテーション</strong>（ブロックとブロックの<strong>外側</strong>の隙間）。
            </p>
          </div>
        </div>
      )}

      {tab === 'level' && (
        <div className="auto-grid-cards">
          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 14, background: '#f8fafc' }}>
            <strong>1レベルマッピング</strong>
            <div style={{ marginTop: 10, padding: 12, borderRadius: 8, background: '#e0f2fe', border: '2px solid #0284c7', textAlign: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
              巨大な1枚のページテーブル（例: 2²²行）
            </div>
            <p style={{ fontSize: '0.8rem', marginTop: 8, color: 'var(--ink-secondary)' }}>
              常に主記憶を圧迫しやすい。
            </p>
          </div>
          <div style={{ border: '2px solid #dc2626', borderRadius: 12, padding: 14, background: '#fef2f2' }}>
            <strong style={{ color: '#b91c1c' }}>2レベルマッピング（★ひっかけ注意）</strong>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 10, fontSize: '0.8rem', fontWeight: 800 }}>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: '#4338ca', color: '#fff' }}>L1テーブル<br />(2¹¹行)</div>
              <span>→</span>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: '#0ea5e9', color: '#fff' }}>L2テーブル<br />(2¹¹行)</div>
            </div>
            <p style={{ fontSize: '0.8rem', marginTop: 8, color: '#991b1b' }}>
              <strong>TLBはキャッシュであり、2レベル目のページテーブルではない！</strong>（テスト対策p.6「×」問題）
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
