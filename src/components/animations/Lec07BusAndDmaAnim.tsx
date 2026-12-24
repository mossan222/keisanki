import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { calcAddressSpace } from '../../utils/answerChecker';

/** 第07回アニメーション：直接制御 vs DMA並列タイムライン ＋ 5大機能バス ＋ アドレス空間計算機 */
export const Lec07BusAndDmaAnim: React.FC = () => {
  const [tab, setTab] = useState<'dma' | 'bus' | 'addr'>('dma');
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0);

  // アドレス空間シミュレータ
  const [addrBits, setAddrBits] = useState(16);
  const [wordBits, setWordBits] = useState(16);
  const space = calcAddressSpace(addrBits, wordBits);

  useEffect(() => {
    if (!playing || tab !== 'dma') return;
    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 6);
    }, 1050);
    return () => window.clearInterval(id);
  }, [playing, tab]);

  const dmaPhaseLabels = [
    'T0: CPUがDMAに「読書き＋範囲」を1回指示',
    'T1: DMAが転送開始！CPUは別処理へ',
    'T2: DMAが主記憶へ直接転送中（CPU自由）',
    'T3: DMAが主記憶へ直接転送中（CPU自由）',
    'T4: DMAが転送完了！CPUへ割込み信号！',
    'T5: CPUが割込みを受け取って完了処理',
  ];

  return (
    <div className="sim-panel">
      <div className="sim-header">
        <div>
          <h3 style={{ fontSize: '1.12rem', fontWeight: 900 }}>インタラクティブ図解：入出力制御とアドレス空間</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            ボタンを切り替えて「直接制御とDMAの違い」「3本バス」「アドレス空間計算」を体験しよう
          </p>
        </div>
        <div className="sim-tabs">
          <button type="button" className={`sim-tab ${tab === 'dma' ? 'active' : ''}`} onClick={() => setTab('dma')}>
            直接制御 vs DMA
          </button>
          <button type="button" className={`sim-tab ${tab === 'bus' ? 'active' : ''}`} onClick={() => setTab('bus')}>
            5大機能＆3本バス
          </button>
          <button type="button" className={`sim-tab ${tab === 'addr' ? 'active' : ''}`} onClick={() => setTab('addr')}>
            アドレス空間計算機
          </button>
        </div>
      </div>

      {tab === 'dma' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="badge-fast">{dmaPhaseLabels[tick]}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="btn btn-sm" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause size={14} /> : <Play size={14} />}
                {playing ? '一時停止' : '再生'}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setTick(0)}>
                <RotateCcw size={14} /> リセット
              </button>
            </div>
          </div>

          <div className="auto-grid-cards">
            {/* 直接制御 */}
            <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 12, background: '#fff7ed' }}>
              <strong style={{ color: '#c2410c' }}>直接制御方式（CPUがずっと拘束）</strong>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 3, marginTop: 10 }}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    style={{
                      height: 36,
                      borderRadius: 6,
                      border: `2px solid ${i === tick ? '#0f172a' : '#fdba74'}`,
                      background: i <= tick ? '#f97316' : '#ffedd5',
                      color: i <= tick ? '#fff' : '#9a3412',
                      fontSize: '0.64rem',
                      fontWeight: 900,
                      padding: 2,
                      textAlign: 'center',
                      lineHeight: 1.15,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {i < 5 ? 'I/O' : '次'}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.8rem', color: '#9a3412', marginTop: 8 }}>
                CPUが1データごとに介入するため、転送中は他の計算が止まる。
              </p>
            </div>

            {/* DMA */}
            <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 12, background: '#f0fdf4' }}>
              <strong style={{ color: '#15803d' }}>間接制御：DMA（CPUは別処理OK！）</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '34px repeat(6, 1fr)', gap: 3, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 900 }}>CPU</span>
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const label = i === 0 ? '指示' : i === 4 ? '割込' : i === 5 ? '確認' : '他';
                    const bg = i === 0 ? '#0284c7' : i === 4 ? '#ef4444' : '#65a30d';
                    return (
                      <div
                        key={i}
                        style={{
                          height: 28,
                          borderRadius: 5,
                          border: `2px solid ${i === tick ? '#0f172a' : 'transparent'}`,
                          background: i <= tick ? bg : '#dcfce7',
                          color: i <= tick ? '#fff' : '#166534',
                          fontSize: '0.64rem',
                          fontWeight: 800,
                          padding: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {label}
                      </div>
                    );
                  })}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '34px repeat(6, 1fr)', gap: 3, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 900 }}>DMA</span>
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const active = i >= 1 && i <= 4;
                    return (
                      <div
                        key={i}
                        style={{
                          height: 28,
                          borderRadius: 5,
                          border: `2px solid ${i === tick ? '#0f172a' : 'transparent'}`,
                          background: i <= tick && active ? '#f59e0b' : '#e2e8f0',
                          color: i <= tick && active ? '#fff' : '#64748b',
                          fontSize: '0.64rem',
                          fontWeight: 800,
                          padding: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {active ? '転送' : '—'}
                      </div>
                    );
                  })}
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#166534', marginTop: 8 }}>
                DMAコントローラが主記憶と直接転送。終わったら<strong>割込み</strong>でCPUへ通知！
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'bus' && (
        <div>
          <div className="svg-scroll-hint">← 横にスクロールできます →</div>
          <div className="svg-scroll-wrap">
            <svg viewBox="0 0 680 230" width="100%" style={{ minWidth: 520, display: 'block', background: '#f8fafc', borderRadius: 12, border: '1.5px solid #cbd5e1' }}>
              {/* 5大機能ボックス */}
              <rect x="24" y="20" width="150" height="58" rx="10" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5" />
              <text x="99" y="45" textAnchor="middle" fontWeight="900" fontSize="14">制御機能</text>
              <text x="99" y="64" textAnchor="middle" fontSize="10.5" fill="#0369a1" fontWeight="700">全体に制御信号</text>

              <rect x="210" y="20" width="150" height="58" rx="10" fill="#dbeafe" stroke="#0f172a" strokeWidth="2.5" />
              <text x="285" y="45" textAnchor="middle" fontWeight="900" fontSize="14">演算機能</text>
              <text x="285" y="64" textAnchor="middle" fontSize="10.5" fill="#1d4ed8" fontWeight="700">ALUで計算</text>

              <rect x="410" y="20" width="150" height="58" rx="10" fill="#fef3c7" stroke="#0f172a" strokeWidth="2.5" />
              <text x="485" y="45" textAnchor="middle" fontWeight="900" fontSize="14">記憶機能</text>
              <text x="485" y="64" textAnchor="middle" fontSize="10.5" fill="#b45309" fontWeight="700">命令とデータを格納</text>

              <rect x="110" y="158" width="170" height="52" rx="10" fill="#ecfccb" stroke="#0f172a" strokeWidth="2.5" />
              <text x="195" y="182" textAnchor="middle" fontWeight="900" fontSize="14">入力機能</text>
              <text x="195" y="198" textAnchor="middle" fontSize="10" fill="#3f6212" fontWeight="700">記憶へデータを送る</text>

              <rect x="370" y="158" width="170" height="52" rx="10" fill="#fce7f3" stroke="#0f172a" strokeWidth="2.5" />
              <text x="455" y="182" textAnchor="middle" fontWeight="900" fontSize="14">出力機能</text>
              <text x="455" y="198" textAnchor="middle" fontSize="10" fill="#9d174d" fontWeight="700">記憶から受け取る</text>

              {/* 3本バス */}
              <line x1="20" y1="100" x2="660" y2="100" stroke="#0284c7" strokeWidth="4" className="anim-dash" />
              <text x="652" y="95" textAnchor="end" fontSize="11" fontWeight="900" fill="#0284c7">アドレスバス（番地指定）</text>

              <line x1="20" y1="120" x2="660" y2="120" stroke="#f59e0b" strokeWidth="4" className="anim-dash-fast" />
              <text x="652" y="115" textAnchor="end" fontSize="11" fontWeight="900" fill="#b45309">データバス（命令・データ）</text>

              <line x1="20" y1="140" x2="660" y2="140" stroke="#65a30d" strokeWidth="3.5" className="anim-dash" />
              <text x="652" y="135" textAnchor="end" fontSize="11" fontWeight="900" fill="#3f6212">コントロールライン（制御信号）</text>

              {/* 接続線 */}
              <line x1="99" y1="78" x2="99" y2="140" stroke="#0f172a" strokeWidth="2" />
              <line x1="285" y1="78" x2="285" y2="120" stroke="#0f172a" strokeWidth="2" />
              <line x1="485" y1="78" x2="485" y2="120" stroke="#0f172a" strokeWidth="2" />
              <line x1="195" y1="120" x2="195" y2="158" stroke="#0f172a" strokeWidth="2" />
              <line x1="455" y1="120" x2="455" y2="158" stroke="#0f172a" strokeWidth="2" />
            </svg>
          </div>
        </div>
      )}

      {tab === 'addr' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="sim-controls">
            <div className="field-group">
              <label>アドレスのビット数</label>
              <select className="field-select" value={addrBits} onChange={(e) => setAddrBits(Number(e.target.value))}>
                {[8, 12, 16, 20, 24].map((b) => (
                  <option key={b} value={b}>{b} ビット</option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label>1語のビット数</label>
              <select className="field-select" value={wordBits} onChange={(e) => setWordBits(Number(e.target.value))}>
                {[8, 16, 32, 64].map((b) => (
                  <option key={b} value={b}>{b} ビット（{b / 8} B）</option>
                ))}
              </select>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => { setAddrBits(16); setWordBits(16); }}>
              演習問1プリセット
            </button>
          </div>

          <div className="decomp-box">
            <div className="decomp-hero">
              <span className="decomp-watermark" style={{ left: 16, color: '#0ea5e9' }}>2ⁿ</span>
              <span className="decomp-watermark" style={{ right: 16, color: '#f59e0b' }}>B</span>
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-muted)' }}>アドレス空間の大きさ</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'var(--font-mono)' }}>
                  {space.totalBytes.toLocaleString()} B
                </div>
              </div>
            </div>
            <div className="decomp-band-fast">
              <strong>番地の数：</strong>
              <span className="mono">2^{addrBits} = {space.addressCount.toLocaleString()} 個</span>
            </div>
            <div className="decomp-band-slow">
              <strong>kB / KiB 換算：</strong>
              <span className="mono">
                {space.kb.toLocaleString(undefined, { maximumFractionDigits: 1 })} kB（÷1000） ／{' '}
                {space.kib.toLocaleString(undefined, { maximumFractionDigits: 1 })} KiB（÷1024）
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
