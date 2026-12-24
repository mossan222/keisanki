import React from 'react';
import { StudyQuestion } from '../../types/study';

/** 問題内に埋め込むSVG図解（第09回アドレッシング図・第12回パイプライン選択図） */
export const QuestionVisual: React.FC<{ visualKey: NonNullable<StudyQuestion['visualKey']> }> = ({
  visualKey,
}) => {
  if (visualKey === 'lec09_fig2_indirect') {
    return (
      <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: 12, padding: 14 }}>
        <svg viewBox="0 0 560 155" width="100%" style={{ maxWidth: 560, display: 'block', margin: '0 auto' }}>
          <defs>
            <marker id="arr-ind" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" fill="#0284c7" />
            </marker>
          </defs>
          <text x="16" y="22" fontSize="12" fontWeight="700" fill="#475569">命令語</text>
          <rect x="16" y="32" width="80" height="44" fill="#fce7f3" stroke="#0f172a" strokeWidth="2" rx="6" />
          <text x="56" y="59" textAnchor="middle" fontSize="13" fontWeight="700">命令部</text>
          <rect x="96" y="32" width="90" height="44" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" rx="6" />
          <text x="141" y="51" textAnchor="middle" fontSize="11" fill="#0369a1" fontWeight="700">アドレス部</text>
          <text x="141" y="68" textAnchor="middle" fontSize="15" fontWeight="900">20</text>

          <text x="315" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">主記憶</text>
          <text x="276" y="58" textAnchor="end" fontSize="12" fontWeight="700" fill="#0369a1">20番地</text>
          <rect x="284" y="34" width="100" height="40" fill="#fef3c7" stroke="#0f172a" strokeWidth="2" rx="6" />
          <text x="334" y="59" textAnchor="middle" fontSize="15" fontWeight="900">25</text>

          <text x="276" y="124" textAnchor="end" fontSize="12" fontWeight="700" fill="#b45309">25番地</text>
          <rect x="284" y="100" width="100" height="40" fill="#d1fae5" stroke="#0f172a" strokeWidth="2" rx="6" />
          <text x="334" y="125" textAnchor="middle" fontSize="14" fontWeight="900" fill="#065f46">データ</text>

          <path d="M186,54 L276,54" stroke="#0284c7" strokeWidth="2.5" fill="none" markerEnd="url(#arr-ind)" className="anim-dash" />
          <path d="M384,54 C440,54 440,120 392,120" stroke="#0284c7" strokeWidth="2.5" fill="none" markerEnd="url(#arr-ind)" className="anim-dash" />
          <text x="454" y="92" fontSize="12" fontWeight="800" fill="#0284c7">2回参照！</text>
        </svg>
      </div>
    );
  }

  if (visualKey === 'lec09_fig3_index') {
    return (
      <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: 12, padding: 14 }}>
        <svg viewBox="0 0 600 185" width="100%" style={{ maxWidth: 600, display: 'block', margin: '0 auto' }}>
          <defs>
            <marker id="arr-idx" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" fill="#0f172a" />
            </marker>
          </defs>
          <rect x="12" y="20" width="66" height="40" fill="#fce7f3" stroke="#0f172a" strokeWidth="2" rx="5" />
          <text x="45" y="45" textAnchor="middle" fontSize="12" fontWeight="700">命令部</text>
          <rect x="78" y="20" width="76" height="40" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" rx="5" />
          <text x="116" y="36" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">レジスタ番号</text>
          <text x="116" y="52" textAnchor="middle" fontSize="14" fontWeight="900">2</text>
          <rect x="154" y="20" width="84" height="40" fill="#fef3c7" stroke="#0f172a" strokeWidth="2" rx="5" />
          <text x="196" y="36" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b45309">アドレス定数</text>
          <text x="196" y="52" textAnchor="middle" fontSize="14" fontWeight="900">100</text>

          <text x="86" y="92" fontSize="11" fontWeight="700" fill="#475569">レジスタ</text>
          {[0, 1, 2, 3].map((r) => (
            <g key={r} transform={`translate(78, ${98 + r * 20})`}>
              <text x="-8" y="14" textAnchor="end" fontSize="11" fontWeight="700">{r}</text>
              <rect width="70" height="20" fill={r === 2 ? '#bae6fd' : '#fff'} stroke="#0f172a" strokeWidth="1.5" />
              <text x="35" y="14" textAnchor="middle" fontSize="11" fontWeight="800">{r === 2 ? '50' : '—'}</text>
            </g>
          ))}

          <circle cx="285" cy="122" r="20" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
          <text x="285" y="128" textAnchor="middle" fontSize="20" fontWeight="900">＋</text>

          <path d="M116,60 L116,74 L160,74 L160,148 L150,148" stroke="#0284c7" strokeWidth="2" fill="none" />
          <path d="M148,148 L260,130" stroke="#0284c7" strokeWidth="2.2" fill="none" markerEnd="url(#arr-idx)" />
          <path d="M196,60 L270,104" stroke="#b45309" strokeWidth="2.2" fill="none" markerEnd="url(#arr-idx)" />
          <path d="M305,122 L392,122" stroke="#0f172a" strokeWidth="2.2" fill="none" markerEnd="url(#arr-idx)" />
          <text x="348" y="114" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">150番地</text>

          <rect x="400" y="98" width="160" height="48" fill="#d1fae5" stroke="#0f172a" strokeWidth="2" rx="8" />
          <text x="480" y="127" textAnchor="middle" fontSize="13" fontWeight="900" fill="#065f46">処理対象データ</text>
        </svg>
      </div>
    );
  }

  if (visualKey === 'lec12_fig1_fde' || visualKey === 'lec12_fig2_fdew') {
    const isFour = visualKey === 'lec12_fig2_fdew';
    const seq = isFour ? ['F', 'D', 'E', 'W'] : ['F', 'D', 'E'];
    const wrongSeq = isFour ? ['D', 'F', 'E', 'W'] : ['D', 'F', 'E'];
    const cols = isFour ? 12 : 9;
    const cellW = 19;
    const colors: Record<string, string> = { F: '#bae6fd', D: '#fde68a', E: '#a7f3d0', W: '#fbcfe8' };

    const charts = [
      { key: '(ア)', s: seq, shift: seq.length },
      { key: '(イ)', s: wrongSeq, shift: seq.length },
      { key: '(ウ)', s: seq, shift: 1 },
      { key: '(エ)', s: wrongSeq, shift: 1 },
    ];

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 10,
        }}
      >
        {charts.map((c) => (
          <div
            key={c.key}
            style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: 10, padding: '8px 10px' }}
          >
            <div style={{ fontWeight: 900, fontSize: '0.86rem', marginBottom: 4 }}>{c.key}</div>
            <svg viewBox={`0 0 ${46 + cols * cellW} 78`} width="100%">
              {[0, 1, 2].map((row) => (
                <g key={row} transform={`translate(0, ${row * 22 + 4})`}>
                  <text x="2" y="14" fontSize="10" fontWeight="700" fill="#475569">命令{row + 1}</text>
                  {c.s.map((st, k) => {
                    const colIdx = row * c.shift + k;
                    return (
                      <g key={k} transform={`translate(${40 + colIdx * cellW}, 0)`}>
                        <rect width={cellW - 2} height="18" rx="3" fill={colors[st]} stroke="#0f172a" strokeWidth="1" />
                        <text x={(cellW - 2) / 2} y="13" textAnchor="middle" fontSize="10" fontWeight="900">
                          {st}
                        </text>
                      </g>
                    );
                  })}
                </g>
              ))}
            </svg>
          </div>
        ))}
      </div>
    );
  }

  return null;
};
