import React, { useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';
import { calcAddressing } from '../../utils/answerChecker';
import { ScrollyContainer, ScrollyStep } from '../study/ScrollyContainer';

type AddrMode = 'immediate' | 'direct' | 'indirect' | 'base' | 'relative';

const PRESET_PREDICTED = {
  opr: 200,
  baseReg: 1000,
  pc: 5,
  memory: [
    { address: 199, value: 202 },
    { address: 200, value: 204 },
    { address: 201, value: 205 },
    { address: 202, value: 53 },
    { address: 203, value: 199 },
    { address: 204, value: 71 },
    { address: 205, value: 201 },
    { address: 1200, value: 203 },
    { address: 1201, value: 1302 },
  ],
};

const PRESET_PRACTICE = {
  opr: 100,
  baseReg: 500,
  pc: 10,
  memory: [
    { address: 100, value: 105 },
    { address: 101, value: 3 },
    { address: 105, value: 42 },
    { address: 110, value: 7 },
    { address: 600, value: 88 },
  ],
};

/** 第09回アニメーション：命令実行5段階スクロール連動 ＋ アドレッシング追跡 ＋ スタックPUSH/POP */
export const Lec09CpuAddressAnim: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(0);
  const [preset, setPreset] = useState<'pred' | 'prac'>('pred');
  const [mode, setMode] = useState<AddrMode>('indirect');
  const [stack, setStack] = useState<number[]>([10, 20]);
  const [nextPush, setNextPush] = useState(30);

  const cur = preset === 'pred' ? PRESET_PREDICTED : PRESET_PRACTICE;
  const memMap: Record<number, number> = Object.fromEntries(cur.memory.map((m) => [m.address, m.value]));
  const calc = calcAddressing(cur.opr, cur.baseReg, cur.pc, memMap);

  const stages: ScrollyStep[] = [
    { id: 'if', badge: 'STEP 1', title: '命令フェッチ（(a)→(b)）', body: 'プログラムカウンタ（PC）が示すアドレスから命令語を取り出し、命令レジスタ（IR）へ格納する作業。' },
    { id: 'id', badge: 'STEP 2', title: '命令デコード（(c)→(d)）', body: 'IRに取り出した命令部を、命令デコーダ（DEC）で解読する作業。' },
    { id: 'ea', badge: 'STEP 3', title: '実効アドレス計算（(e)→(f)）', body: 'オペランド部を使ってアドレッシングを行い、演算データがある実効アドレスを計算する作業。' },
    { id: 'of', badge: 'STEP 4', title: 'オペランドフェッチ（(g)）', body: '計算した実効アドレスを使い、データを主記憶から汎用レジスタ（GR）へ取り出す作業。' },
    { id: 'ex', badge: 'STEP 5', title: '実行（(h)）', body: '解読された命令とデータを使って、ALU（演算装置）で演算を実行する作業。' },
  ];

  const activeModeInfo: Record<AddrMode, { label: string; eaText: string; value: number | null; highlight: number[]; formula: string }> = {
    immediate: { label: '即値', eaText: 'なし', value: calc.immediate.value, highlight: [], formula: `opr = ${cur.opr} がそのまま対象データ` },
    direct: { label: '直接', eaText: `${calc.direct.ea}`, value: calc.direct.value, highlight: [calc.direct.ea], formula: `(${cur.opr}) = ${calc.direct.value}` },
    indirect: { label: '間接', eaText: `${calc.indirect.ea}`, value: calc.indirect.value, highlight: [cur.opr, calc.indirect.ea ?? -1], formula: `(${cur.opr}) = ${calc.indirect.ea} → (${calc.indirect.ea}) = ${calc.indirect.value}` },
    base: { label: '基底', eaText: `${calc.base.ea}`, value: calc.base.value, highlight: [calc.base.ea], formula: `(${cur.opr} + 基底${cur.baseReg}) = (${calc.base.ea}) = ${calc.base.value}` },
    relative: { label: '相対', eaText: `${calc.relative.ea}`, value: calc.relative.value, highlight: [calc.relative.ea], formula: `(${cur.opr} + PC${cur.pc}) = (${calc.relative.ea}) = ${calc.relative.value}` },
  };
  const info = activeModeInfo[mode];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* 命令実行5段階 スロークロリーテリング */}
      <div className="sim-panel">
        <div className="sim-header">
          <div>
            <h3 style={{ fontSize: '1.12rem', fontWeight: 900 }}>スクロール連動：命令実行の5段階（穴埋め例題対応）</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              各ステップカードをスクロールまたはクリックすると、CPU内の主役ブロックが光ります
            </p>
          </div>
        </div>
        <ScrollyContainer
          steps={stages}
          activeIndex={stageIdx}
          onStepChange={setStageIdx}
          themeColor="#0284c7"
          visual={
            <svg
              viewBox="0 0 420 270"
              width="420"
              height="270"
              className="scrolly-visual-svg"
              style={{ display: 'block', background: '#f8fafc', border: '2px solid #0f172a', borderRadius: 14 }}
            >
              {/* 主記憶 */}
              <rect x="278" y="24" width="120" height="222" rx="10" fill={stageIdx === 0 || stageIdx === 3 ? '#fef3c7' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
              <text x="338" y="48" textAnchor="middle" fontWeight="900" fontSize="13">主記憶</text>
              <rect x="292" y="64" width="92" height="36" rx="6" fill={stageIdx === 0 ? '#f59e0b' : '#f1f5f9'} stroke="#0f172a" strokeWidth="1.5" />
              <text x="338" y="87" textAnchor="middle" fontSize="11" fontWeight="800" fill={stageIdx === 0 ? '#fff' : '#0f172a'}>命令語</text>
              <rect x="292" y="160" width="92" height="36" rx="6" fill={stageIdx === 3 ? '#f59e0b' : '#f1f5f9'} stroke="#0f172a" strokeWidth="1.5" />
              <text x="338" y="183" textAnchor="middle" fontSize="11" fontWeight="800" fill={stageIdx === 3 ? '#fff' : '#0f172a'}>対象データ</text>

              {/* PC */}
              <rect x="24" y="24" width="108" height="44" rx="8" fill={stageIdx === 0 ? '#0284c7' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
              <text x="78" y="51" textAnchor="middle" fontWeight="900" fontSize="12" fill={stageIdx === 0 ? '#fff' : '#0f172a'}>PC (次の番地)</text>

              {/* IR */}
              <rect x="148" y="24" width="100" height="44" rx="8" fill={stageIdx === 0 || stageIdx === 1 ? '#0ea5e9' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
              <text x="198" y="51" textAnchor="middle" fontWeight="900" fontSize="12" fill={stageIdx === 0 || stageIdx === 1 ? '#fff' : '#0f172a'}>IR (命令)</text>

              {/* 命令デコーダ */}
              <rect x="24" y="96" width="128" height="46" rx="8" fill={stageIdx === 1 ? '#0284c7' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
              <text x="88" y="124" textAnchor="middle" fontWeight="900" fontSize="12" fill={stageIdx === 1 ? '#fff' : '#0f172a'}>命令デコーダ</text>

              {/* アドレッシング */}
              <rect x="164" y="96" width="94" height="46" rx="8" fill={stageIdx === 2 ? '#0284c7' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
              <text x="211" y="116" textAnchor="middle" fontWeight="900" fontSize="10.5" fill={stageIdx === 2 ? '#fff' : '#0f172a'}>アドレッシング</text>
              <text x="211" y="131" textAnchor="middle" fontWeight="700" fontSize="9.5" fill={stageIdx === 2 ? '#e0f2fe' : '#64748b'}>EA計算</text>

              {/* 汎用レジスタ */}
              <rect x="144" y="166" width="114" height="44" rx="8" fill={stageIdx === 3 ? '#0284c7' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
              <text x="201" y="193" textAnchor="middle" fontWeight="900" fontSize="12" fill={stageIdx === 3 ? '#fff' : '#0f172a'}>汎用レジスタ</text>

              {/* ALU */}
              <rect x="24" y="182" width="100" height="58" rx="10" fill={stageIdx === 4 ? '#10b981' : '#fff'} stroke="#0f172a" strokeWidth="2.5" />
              <text x="74" y="210" textAnchor="middle" fontWeight="900" fontSize="15" fill={stageIdx === 4 ? '#fff' : '#0f172a'}>ALU</text>
              <text x="74" y="226" textAnchor="middle" fontSize="10" fontWeight="700" fill={stageIdx === 4 ? '#d1fae5' : '#64748b'}>演算実行</text>

              {/* アクティブ矢印 */}
              {stageIdx === 0 && <line x1="292" y1="82" x2="248" y2="48" stroke="#f59e0b" strokeWidth="4" className="anim-dash-fast" />}
              {stageIdx === 1 && <line x1="170" y1="68" x2="105" y2="96" stroke="#0284c7" strokeWidth="4" className="anim-dash-fast" />}
              {stageIdx === 2 && <line x1="258" y1="120" x2="292" y2="174" stroke="#0284c7" strokeWidth="4" className="anim-dash-fast" />}
              {stageIdx === 3 && <line x1="292" y1="184" x2="258" y2="188" stroke="#f59e0b" strokeWidth="4" className="anim-dash-fast" />}
              {stageIdx === 4 && <line x1="144" y1="200" x2="124" y2="206" stroke="#10b981" strokeWidth="4" className="anim-dash-fast" />}
            </svg>
          }
        />
      </div>

      {/* アドレッシング追跡シミュレータ */}
      <div className="sim-panel">
        <div className="sim-header">
          <div>
            <h3 style={{ fontSize: '1.12rem', fontWeight: 900 }}>アドレッシング5方式 ポインタ追跡シミュレータ</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
              ★本番予告（opr1=200）と練習1（opr=100）を切り替え、番地のたどり方を目で覚えよう！
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: preset === 'pred' ? '#fef2f2' : '#fff',
                borderColor: preset === 'pred' ? '#dc2626' : '#0f172a',
                color: preset === 'pred' ? '#b91c1c' : '#0f172a',
              }}
              onClick={() => setPreset('pred')}
            >
              ★本番予告 (opr1=200)
            </button>
            <button type="button" className={`btn btn-sm ${preset === 'prac' ? 'btn-primary' : ''}`} onClick={() => setPreset('prac')}>
              練習1 (opr=100)
            </button>
          </div>
        </div>

        <div className="sim-tabs">
          {(['immediate', 'direct', 'indirect', 'base', 'relative'] as AddrMode[]).map((m) => (
            <button key={m} type="button" className={`sim-tab ${mode === m ? 'active' : ''}`} onClick={() => setMode(m)}>
              {activeModeInfo[m].label}
            </button>
          ))}
        </div>

        <div className="split-grid-addr">
          <div className="decomp-box">
            <div className="decomp-hero">
              <span className="decomp-watermark" style={{ left: 14, color: '#0284c7' }}>EA</span>
              <span className="decomp-watermark" style={{ right: 14, color: '#10b981' }}>VAL</span>
              <div style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ink-muted)' }}>{info.label}アドレッシングの対象データ</div>
                <div style={{ fontSize: '2.2rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: '#047857' }}>
                  {info.value ?? '—'}
                </div>
              </div>
            </div>
            <div className="decomp-band-fast">
              <strong>① 実効アドレス：</strong>
              <span className="mono">{info.eaText}</span>
            </div>
            <div className="decomp-band-slow">
              <strong>② たどり方：</strong>
              <span className="mono">{info.formula}</span>
            </div>
          </div>

          <div style={{ border: '2px solid #0f172a', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
            <div style={{ background: '#0f172a', color: '#fff', fontSize: '0.78rem', fontWeight: 800, padding: '6px 10px', textAlign: 'center' }}>
              主記憶メモリ表（基底={cur.baseReg} / PC={cur.pc}）
            </div>
            <table className="term-table" style={{ fontSize: '0.84rem' }}>
              <thead>
                <tr>
                  <th>アドレス</th>
                  <th>中身</th>
                </tr>
              </thead>
              <tbody>
                {cur.memory.map((row) => {
                  const isHit = info.highlight.includes(row.address);
                  const isFinal =
                    (mode === 'direct' && row.address === calc.direct.ea) ||
                    (mode === 'indirect' && row.address === calc.indirect.ea) ||
                    (mode === 'base' && row.address === calc.base.ea) ||
                    (mode === 'relative' && row.address === calc.relative.ea);
                  return (
                    <tr key={row.address} style={{ background: isFinal ? '#d1fae5' : isHit ? '#e0f2fe' : '#fff' }}>
                      <td className="mono" style={{ fontWeight: isHit ? 900 : 600, padding: '5px 10px' }}>
                        {row.address}
                        {isHit && !isFinal && <span style={{ marginLeft: 6, fontSize: '0.7rem', color: '#0284c7' }}>①参照</span>}
                        {isFinal && <span style={{ marginLeft: 6, fontSize: '0.7rem', color: '#047857' }}>★答え</span>}
                      </td>
                      <td className="mono" style={{ fontWeight: 900, padding: '5px 10px' }}>{row.value}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* スタック体験ミニウィジェット */}
      <div className="sim-panel">
        <div className="sim-header">
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 900 }}>ミニ体験：スタック（LIFO / FILO）</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>PUSHで格納（SPは−1）、POPで取り出し（SPは＋1）</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                if (stack.length >= 5) return;
                setStack((s) => [...s, nextPush]);
                setNextPush((n) => n + 10);
              }}
            >
              <ArrowDownToLine size={14} /> PUSH ({nextPush})
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setStack((s) => s.slice(0, -1))}
              disabled={stack.length === 0}
            >
              <ArrowUpFromLine size={14} /> POP
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', gap: 6, minHeight: 100 }}>
          {stack.length === 0 ? (
            <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>スタックは空です</span>
          ) : (
            stack.map((val, idx) => (
              <div
                key={`${val}-${idx}`}
                className="anim-pop"
                style={{
                  width: 'min(100%, 200px)',
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: '2px solid #0f172a',
                  background: idx === stack.length - 1 ? '#0ea5e9' : '#e2e8f0',
                  color: idx === stack.length - 1 ? '#fff' : '#0f172a',
                  fontWeight: 900,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.88rem',
                }}
              >
                <span>{val}</span>
                <span>{idx === stack.length - 1 ? '← SP (TOP)' : ''}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
