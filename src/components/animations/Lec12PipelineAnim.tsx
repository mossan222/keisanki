import React, { useState } from 'react';
import { calcPipelineStats } from '../../utils/answerChecker';

/** 第12回アニメーション：パイプライン＆CPIシミュレータ ＋ 3大ハザード ＋ 高速化技術比較 */
export const Lec12PipelineAnim: React.FC = () => {
  const [tab, setTab] = useState<'cpi' | 'hazard' | 'arch'>('cpi');
  const [stages, setStages] = useState(5);
  const [instCount, setInstCount] = useState(20);
  const [hazardType, setHazardType] = useState<'struct' | 'data' | 'control'>('control');

  const stats = calcPipelineStats(stages, instCount);
  const previewRows = Math.min(instCount, 6);
  const previewCols = stages + previewRows - 1;
  const stageLabels = ['IF', 'RF', 'EX', 'MEM', 'WB', 'S6', 'S7'];
  const stageColors = ['#0284c7', '#f59e0b', '#10b981', '#db2777', '#6366f1', '#0d9488', '#ea580c'];

  return (
    <div className="sim-panel">
      <div className="sim-header">
        <div>
          <h3 style={{ fontSize: '1.12rem', fontWeight: 900 }}>インタラクティブ図解：パイプライン＆CPU高速化</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            本番予告（5ステージ・20命令 → 24クロック・CPI 1.2）と3大ハザードを動かして理解！
          </p>
        </div>
        <div className="sim-tabs">
          <button type="button" className={`sim-tab ${tab === 'cpi' ? 'active' : ''}`} onClick={() => setTab('cpi')}>
            パイプライン & CPI
          </button>
          <button type="button" className={`sim-tab ${tab === 'hazard' ? 'active' : ''}`} onClick={() => setTab('hazard')}>
            3大ハザード
          </button>
          <button type="button" className={`sim-tab ${tab === 'arch' ? 'active' : ''}`} onClick={() => setTab('arch')}>
            高速化技術比較
          </button>
        </div>
      </div>

      {tab === 'cpi' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ borderColor: '#dc2626', color: '#b91c1c', background: '#fef2f2' }}
              onClick={() => { setStages(5); setInstCount(20); }}
            >
              ★本番予告 問2（20命令 → 24クロック）
            </button>
            <button type="button" className="btn btn-sm" onClick={() => { setStages(5); setInstCount(5); }}>
              問1（5命令 → 9クロック）
            </button>
            <button type="button" className="btn btn-sm" onClick={() => { setStages(5); setInstCount(100); }}>
              練習3（100命令 → 104クロック）
            </button>
          </div>

          <div className="sim-controls">
            <div className="field-group" style={{ minWidth: 160 }}>
              <label>ステージ数：{stages}</label>
              <input type="range" min={3} max={7} value={stages} onChange={(e) => setStages(Number(e.target.value))} />
            </div>
            <div className="field-group" style={{ minWidth: 200 }}>
              <label>命令数：{instCount} 命令</label>
              <input type="range" min={1} max={100} value={instCount} onChange={(e) => setInstCount(Number(e.target.value))} />
            </div>
          </div>

          {/* タイムチャート */}
          <div style={{ overflowX: 'auto', padding: 12, background: '#f8fafc', borderRadius: 12, border: '1.5px solid #cbd5e1' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ink-muted)', marginBottom: 8 }}>
              先頭 {previewRows} 命令のパイプライン図（1列＝1クロック）
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 360 }}>
              {Array.from({ length: previewRows }).map((_, r) => (
                <div key={r} style={{ display: 'grid', gridTemplateColumns: `52px repeat(${previewCols}, minmax(28px, 1fr))`, gap: 3, alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 900 }}>命令{r + 1}</span>
                  {Array.from({ length: previewCols }).map((_, c) => {
                    const stIdx = c - r;
                    const active = stIdx >= 0 && stIdx < stages;
                    return (
                      <div
                        key={c}
                        style={{
                          height: 24,
                          borderRadius: 5,
                          background: active ? stageColors[stIdx % stageColors.length] : 'transparent',
                          border: active ? '1.5px solid #0f172a' : '1px dashed #e2e8f0',
                          color: '#fff',
                          fontSize: '0.68rem',
                          fontWeight: 900,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {active ? stageLabels[stIdx] : ''}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="decomp-box">
            <div className="decomp-hero">
              <span className="decomp-watermark" style={{ left: 16, color: '#0d9488' }}>CPI</span>
              <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', justifyContent: 'center', position: 'relative' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ink-muted)' }}>総クロック数</div>
                  <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: '#0d9488' }}>
                    {stats.totalClocks} クロック
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--ink-muted)' }}>CPI</div>
                  <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: '#0284c7' }}>
                    {stats.cpi.toFixed(2).replace(/\.?0+$/, '')}
                  </div>
                </div>
              </div>
            </div>
            <div className="decomp-band-fast">
              <strong>公式：</strong>
              <span className="mono">
                {stages}×1 + ({instCount} − 1)×1 = {stats.totalClocks} クロック ／ CPI = {stats.totalClocks} ÷ {instCount} = {stats.cpi.toFixed(2).replace(/\.?0+$/, '')}
              </span>
            </div>
            <div className="decomp-band-slow">
              <strong>逐次処理との比較：</strong>
              <span className="mono">
                逐次処理 = {stages} × {instCount} = {stats.sequentialClocks} クロック（約 {stats.speedup.toFixed(2)} 倍高速！）
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'hazard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className={`sim-tab ${hazardType === 'struct' ? 'active' : ''}`} onClick={() => setHazardType('struct')}>構造ハザード</button>
            <button type="button" className={`sim-tab ${hazardType === 'data' ? 'active' : ''}`} onClick={() => setHazardType('data')}>データハザード</button>
            <button type="button" className={`sim-tab ${hazardType === 'control' ? 'active' : ''}`} onClick={() => setHazardType('control')}>制御ハザード</button>
          </div>

          {hazardType === 'struct' && (
            <div style={{ border: '2px solid #dc2626', borderRadius: 12, padding: 14, background: '#fef2f2' }}>
              <strong style={{ color: '#b91c1c' }}>構造ハザード（ハードウェア資源の競合）</strong>
              <div style={{ overflowX: 'auto', marginTop: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '52px repeat(5, 1fr)', gap: 4, minWidth: 300 }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 900 }}>命令1</span>
                  {['IF', 'RF', 'EX', 'MEM!', 'WB'].map((s, i) => (
                    <div key={i} style={{ padding: '5px 2px', textAlign: 'center', borderRadius: 5, fontSize: '0.7rem', fontWeight: 900, background: s === 'MEM!' ? '#ef4444' : '#0284c7', color: '#fff' }}>{s}</div>
                  ))}
                  <span style={{ fontSize: '0.74rem', fontWeight: 900 }}>命令4</span>
                  {['', '', '', 'WAIT', 'IF!'].map((s, i) => (
                    <div key={i} className={s === 'WAIT' ? 'anim-hazard' : undefined} style={{ padding: '5px 2px', textAlign: 'center', borderRadius: 5, fontSize: '0.7rem', fontWeight: 900, background: s === 'WAIT' ? '#f59e0b' : s === 'IF!' ? '#ef4444' : 'transparent', color: s ? '#fff' : 'transparent' }}>{s}</div>
                  ))}
                </div>
              </div>
              <p style={{ fontSize: '0.84rem', marginTop: 10, color: '#991b1b' }}>同じメモリに2つの命令が同時アクセス！1クロック<strong>ストール（一時停止）</strong>で解消。</p>
            </div>
          )}

          {hazardType === 'data' && (
            <div style={{ border: '2px solid #ea580c', borderRadius: 12, padding: 14, background: '#fff7ed' }}>
              <strong style={{ color: '#c2410c' }}>データハザード（RAW：Read After Write 依存）</strong>
              <div style={{ overflowX: 'auto', marginTop: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '52px repeat(5, 1fr)', gap: 4, minWidth: 300 }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 900 }}>命令1</span>
                  {['IF', 'RF', 'EX(書)', 'WB', ''].map((s, i) => (
                    <div key={i} style={{ padding: '5px 2px', textAlign: 'center', borderRadius: 5, fontSize: '0.68rem', fontWeight: 900, background: s ? '#0d9488' : 'transparent', color: '#fff' }}>{s}</div>
                  ))}
                  <span style={{ fontSize: '0.74rem', fontWeight: 900 }}>命令2</span>
                  {['', 'IF', 'STALL', 'RF(読)', 'EX'].map((s, i) => (
                    <div key={i} className={s === 'STALL' ? 'anim-hazard' : undefined} style={{ padding: '5px 2px', textAlign: 'center', borderRadius: 5, fontSize: '0.68rem', fontWeight: 900, background: s === 'STALL' ? '#ef4444' : s ? '#0284c7' : 'transparent', color: '#fff' }}>{s}</div>
                  ))}
                </div>
              </div>
              <p style={{ fontSize: '0.84rem', marginTop: 10, color: '#9a3412' }}>先行命令1がレジスタに書き込む前に命令2が読もうとする → <strong>ストール</strong>やスケジューリングで対処。</p>
            </div>
          )}

          {hazardType === 'control' && (
            <div style={{ border: '2px solid #db2777', borderRadius: 12, padding: 14, background: '#fdf2f8' }}>
              <strong style={{ color: '#9d174d' }}>制御ハザード（分岐ハザード）</strong>
              <div style={{ overflowX: 'auto', marginTop: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '52px repeat(5, 1fr)', gap: 4, minWidth: 300 }}>
                  <span style={{ fontSize: '0.74rem', fontWeight: 900 }}>JUMP</span>
                  {['IF', 'RF', 'EX(分岐)', 'WB', ''].map((s, i) => (
                    <div key={i} style={{ padding: '5px 2px', textAlign: 'center', borderRadius: 5, fontSize: '0.66rem', fontWeight: 900, background: s ? '#db2777' : 'transparent', color: '#fff' }}>{s}</div>
                  ))}
                  <span style={{ fontSize: '0.74rem', fontWeight: 900 }}>先読み</span>
                  {['', 'IF', '破棄×', '—', '—'].map((s, i) => (
                    <div key={i} className={s === '破棄×' ? 'anim-hazard' : undefined} style={{ padding: '5px 2px', textAlign: 'center', borderRadius: 5, fontSize: '0.66rem', fontWeight: 900, background: s === '破棄×' ? '#ef4444' : s === 'IF' ? '#94a3b8' : 'transparent', color: s === '—' ? '#94a3b8' : '#fff' }}>{s}</div>
                  ))}
                </div>
              </div>
              <p style={{ fontSize: '0.84rem', marginTop: 10, color: '#831843' }}>分岐命令によって先読みしていた命令が無駄になる！対策は<strong>分岐命令を少なくする</strong>こと。</p>
            </div>
          )}
        </div>
      )}

      {tab === 'arch' && (
        <div className="auto-grid-cards">
          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 12, background: '#e0f2fe' }}>
            <strong style={{ color: '#0369a1' }}>スーパーパイプライン</strong>
            <div style={{ display: 'flex', gap: 2, marginTop: 8 }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} style={{ flex: 1, height: 22, background: '#0284c7', borderRadius: 3 }} />
              ))}
            </div>
            <p style={{ fontSize: '0.78rem', marginTop: 8 }}>各ステージを<strong>さらに細かく分割</strong>してクロック時間を短縮。</p>
          </div>

          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 12, background: '#ccfbf1' }}>
            <strong style={{ color: '#115e59' }}>スーパースカラ</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
              <div style={{ display: 'flex', gap: 2 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ flex: 1, height: 12, background: '#0d9488', borderRadius: 3 }} />)}</div>
              <div style={{ display: 'flex', gap: 2 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ flex: 1, height: 12, background: '#14b8a6', borderRadius: 3 }} />)}</div>
            </div>
            <p style={{ fontSize: '0.78rem', marginTop: 8 }}><strong>複数パイプライン(way)</strong>を並列稼働。CPUが out of order 実行。</p>
          </div>

          <div style={{ border: '2px solid #0f172a', borderRadius: 12, padding: 12, background: '#fef3c7' }}>
            <strong style={{ color: '#92400e' }}>VLIW</strong>
            <div style={{ display: 'flex', gap: 2, marginTop: 8, border: '2px solid #0f172a', padding: 2, borderRadius: 5, background: '#fff' }}>
              <div style={{ flex: 1, height: 18, background: '#f59e0b', borderRadius: 2, fontSize: '0.62rem', color: '#fff', fontWeight: 900, textAlign: 'center' }}>I1</div>
              <div style={{ flex: 1, height: 18, background: '#f59e0b', borderRadius: 2, fontSize: '0.62rem', color: '#fff', fontWeight: 900, textAlign: 'center' }}>I2</div>
              <div style={{ flex: 1, height: 18, background: '#cbd5e1', borderRadius: 2, fontSize: '0.62rem', color: '#334155', fontWeight: 900, textAlign: 'center' }}>NOP</div>
            </div>
            <p style={{ fontSize: '0.78rem', marginTop: 8 }}><strong>コンパイラ</strong>が複数命令を1つの長い複合命令に詰める。</p>
          </div>
        </div>
      )}
    </div>
  );
};
