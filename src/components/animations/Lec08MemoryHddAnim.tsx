import React, { useState } from 'react';
import { calcHddAccessTime } from '../../utils/answerChecker';

/** 第08回アニメーション：磁気ディスク回転＆アクセス時間シミュレータ ＋ SRAM/DRAM比較 ＋ 記憶階層 */
export const Lec08MemoryHddAnim: React.FC = () => {
  const [tab, setTab] = useState<'hdd' | 'sram' | 'hier'>('hdd');

  // HDDアクセス時間（初期値は★本番予告：6000rpm, 20ms, 20kB/track, 4kB → 27ms）
  const [rpm, setRpm] = useState(6000);
  const [seekMs, setSeekMs] = useState(20);
  const [trackKB, setTrackKB] = useState(20);
  const [dataKB, setDataKB] = useState(4);

  const res = calcHddAccessTime({ rpm, seekMs, trackCapacityKB: trackKB, dataKB });
  const totalSafe = Math.max(res.totalMs, 0.001);
  const spinDur = Math.max(0.5, 60 / rpm * 240); // 視覚用に回転速度を比例調整

  const hierarchy = [
    { name: 'レジスタ', cap: '0.1〜1 kB', time: '0.2〜3 ns', width: 32, color: '#0284c7' },
    { name: 'キャッシュ', cap: '16 kB〜8 MB', time: '1〜10 ns', width: 46, color: '#0ea5e9' },
    { name: '主記憶 (DRAM)', cap: '1 GB〜', time: '30〜100 ns', width: 60, color: '#38bdf8' },
    { name: 'SSD', cap: '64 GB〜8 TB', time: '50 μs〜1 ms', width: 74, color: '#f59e0b' },
    { name: 'HDD', cap: '64 GB〜14 TB', time: '10〜20 ms', width: 88, color: '#ea580c' },
    { name: 'CD / DVD / BD', cap: '700 MB〜128 GB', time: '100〜200 ms', width: 100, color: '#9a3412' },
  ];

  return (
    <div className="sim-panel">
      <div className="sim-header">
        <div>
          <h3 style={{ fontSize: '1.12rem', fontWeight: 900 }}>インタラクティブ図解：半導体メモリ＆磁気ディスク</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            本番予告の問4（27 ms）を動かしながら3段階の足し算を完全理解！
          </p>
        </div>
        <div className="sim-tabs">
          <button type="button" className={`sim-tab ${tab === 'hdd' ? 'active' : ''}`} onClick={() => setTab('hdd')}>
            HDDアクセス時間
          </button>
          <button type="button" className={`sim-tab ${tab === 'sram' ? 'active' : ''}`} onClick={() => setTab('sram')}>
            SRAM vs DRAM
          </button>
          <button type="button" className={`sim-tab ${tab === 'hier' ? 'active' : ''}`} onClick={() => setTab('hier')}>
            記憶装置階層
          </button>
        </div>
      </div>

      {tab === 'hdd' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ borderColor: '#dc2626', color: '#b91c1c', background: '#fef2f2' }}
              onClick={() => { setRpm(6000); setSeekMs(20); setTrackKB(20); setDataKB(4); }}
            >
              ★本番予告 問4（27 ms）
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => { setRpm(3000); setSeekMs(15); setTrackKB(25); setDataKB(5); }}
            >
              練習4（29 ms）
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => { setRpm(12000); setSeekMs(10); setTrackKB(20); setDataKB(4); }}
            >
              高速化実験（12000 rpm）
            </button>
          </div>

          <div className="split-grid-hdd">
            {/* 回転ディスクSVG */}
            <svg viewBox="0 0 220 200" width="100%" style={{ maxWidth: 230, margin: '0 auto', display: 'block' }}>
              <g style={{ transformOrigin: '105px 100px', animation: `spinSlow ${spinDur}s linear infinite` }}>
                <circle cx="105" cy="100" r="82" fill="#e2e8f0" stroke="#0f172a" strokeWidth="3" />
                <circle cx="105" cy="100" r="64" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="6 4" />
                <circle cx="105" cy="100" r="46" fill="none" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="18 6" />
                <circle cx="105" cy="100" r="28" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
                {/* 目的セクタ */}
                <path d="M105,54 A46,46 0 0,1 144,76 L132,85 A31,31 0 0,0 105,69 Z" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5" />
                <circle cx="105" cy="100" r="14" fill="#0f172a" />
                <circle cx="105" cy="100" r="5" fill="#fff" />
              </g>
              {/* 可動アーム */}
              <g style={{ transformOrigin: '198px 168px' }}>
                <line x1="198" y1="168" x2="128" y2="74" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
                <circle cx="198" cy="168" r="10" fill="#ea580c" stroke="#0f172a" strokeWidth="2" />
                <rect x="120" y="66" width="14" height="10" rx="2" fill="#ef4444" stroke="#0f172a" strokeWidth="1.5" />
              </g>
              <text x="105" y="196" textAnchor="middle" fontSize="11" fontWeight="800" fill="#475569">
                {rpm.toLocaleString()} rpm（1回転 = {res.rotationMs.toFixed(1)} ms）
              </text>
            </svg>

            {/* パラメータ */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="field-group">
                <label>回転数：{rpm.toLocaleString()} 回転/分</label>
                <input type="range" min={1500} max={15000} step={500} value={rpm} onChange={(e) => setRpm(Number(e.target.value))} />
              </div>
              <div className="field-group">
                <label>平均位置決め（シーク）時間：{seekMs} ms</label>
                <input type="range" min={2} max={40} step={1} value={seekMs} onChange={(e) => setSeekMs(Number(e.target.value))} />
              </div>
              <div className="hdd-num-inputs">
                <div className="field-group">
                  <label>1トラック容量 (kB)</label>
                  <input
                    type="number"
                    className="field-input"
                    min={1}
                    value={trackKB}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v) && v >= 0) setTrackKB(v === 0 ? 1 : v);
                    }}
                  />
                </div>
                <div className="field-group">
                  <label>転送データ量 (kB)</label>
                  <input
                    type="number"
                    className="field-input"
                    min={1}
                    value={dataKB}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (Number.isFinite(v) && v >= 0) setDataKB(v === 0 ? 1 : v);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* タイムライン比率バー */}
          <div style={{ display: 'flex', height: 34, borderRadius: 10, overflow: 'hidden', border: '2px solid #0f172a' }}>
            <div style={{ width: `${(res.seekMs / totalSafe) * 100}%`, background: '#0284c7', color: '#fff', fontSize: '0.72rem', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 36 }}>
              {res.seekMs.toFixed(1)}
            </div>
            <div style={{ width: `${(res.avgLatencyMs / totalSafe) * 100}%`, background: '#f59e0b', color: '#0f172a', fontSize: '0.72rem', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 36 }}>
              {res.avgLatencyMs.toFixed(1)}
            </div>
            <div style={{ width: `${(res.transferMs / totalSafe) * 100}%`, background: '#10b981', color: '#fff', fontSize: '0.72rem', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 36 }}>
              {res.transferMs.toFixed(1)}
            </div>
          </div>

          {/* 朝日新聞風3段階分解カード */}
          <div className="decomp-box">
            <div className="decomp-hero">
              <span className="decomp-watermark" style={{ left: 16, color: '#ea580c' }}>HDD</span>
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-muted)' }}>平均アクセス時間（合計）</div>
                <div style={{ fontSize: '2.1rem', fontWeight: 900, fontFamily: 'var(--font-mono)' }}>
                  {res.totalMs.toFixed(2).replace(/\.00$/, '')} ms
                </div>
              </div>
            </div>
            <div className="decomp-band-fast">
              <strong>① 平均位置決め時間：</strong>
              <span className="mono">{res.seekMs} ms</span>
            </div>
            <div className="decomp-band-slow">
              <strong>② 平均回転待ち時間（半回転）：</strong>
              <span className="mono">
                (60 ÷ {rpm}) × 1000 × 1/2 = {res.rotationMs.toFixed(2).replace(/\.00$/, '')} ÷ 2 = {res.avgLatencyMs.toFixed(2).replace(/\.00$/, '')} ms
              </span>
            </div>
            <div className="decomp-band-ok">
              <strong>③ データ転送時間：</strong>
              <span className="mono">
                {dataKB} kB ÷ ({trackKB} kB ÷ {res.rotationMs.toFixed(1)} ms) = {res.transferMs.toFixed(2).replace(/\.00$/, '')} ms
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'sram' && (
        <div className="auto-grid-cards">
          <div style={{ border: '2px solid #0f172a', borderRadius: 14, padding: 16, background: '#e0f2fe' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: '1.05rem', color: '#0369a1' }}>SRAM（静的）</strong>
              <span className="badge-fast">リフレッシュ不要</span>
            </div>
            <div style={{ height: 110, background: '#fff', border: '2px solid #0f172a', borderRadius: 10, padding: 10, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
              <div style={{ width: '100%', height: '92%', background: '#0ea5e9', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: '0.88rem' }}>
                電源ON中は安定保持！
              </div>
            </div>
            <p style={{ fontSize: '0.84rem', marginTop: 10, color: '#0c4a6e' }}>
              フリップフロップ回路で記憶。<strong>高速・小容量・高コスト</strong> → レジスタやキャッシュ向け。
            </p>
          </div>

          <div style={{ border: '2px solid #0f172a', borderRadius: 14, padding: 16, background: '#fef3c7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: '1.05rem', color: '#b45309' }}>DRAM（動的）</strong>
              <span className="badge-slow">リフレッシュ必要</span>
            </div>
            <div style={{ position: 'relative', height: 110, background: '#fff', border: '2px solid #0f172a', borderRadius: 10, padding: 10, display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
              <div className="anim-dram-drain" style={{ width: '100%', borderRadius: 6 }} />
              <div
                className="anim-refresh-flash"
                style={{
                  position: 'absolute',
                  inset: 8,
                  borderRadius: 6,
                  background: 'rgba(14, 165, 233, 0.88)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                }}
              >
                ⚡ リフレッシュ（再充電）
              </div>
            </div>
            <p style={{ fontSize: '0.84rem', marginTop: 10, color: '#78350f' }}>
              コンデンサが自然放電するため定期的な再書き込みが必要。<strong>大容量・低コスト</strong> → 主記憶向け。
            </p>
          </div>
        </div>
      )}

      {tab === 'hier' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, width: '100%', fontSize: '0.78rem', fontWeight: 900 }}>
            <span className="badge-fast">▲ 上ほど高速・小容量・高コスト</span>
            <span className="badge-slow">▼ 下ほど低速・大容量・低コスト</span>
          </div>
          {hierarchy.map((h) => (
            <div
              key={h.name}
              style={{
                width: `${h.width}%`,
                minWidth: 'min(100%, 220px)',
                background: h.color,
                color: '#fff',
                border: '2px solid #0f172a',
                borderRadius: 10,
                padding: '9px 14px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 6,
                fontWeight: 800,
                fontSize: '0.86rem',
              }}
            >
              <span>{h.name}</span>
              <span className="mono" style={{ fontSize: '0.8rem', opacity: 0.96 }}>
                {h.time} ／ {h.cap}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
