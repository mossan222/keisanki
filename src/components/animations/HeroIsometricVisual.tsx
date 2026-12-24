import React from 'react';

/**
 * TOPページ用アイソメトリック（等角投影）ループアニメーション
 * CPU・キャッシュ・主記憶・HDD・I/O の間をシアン（命令/高速）とアンバー（データ/低速）のパケットが往復
 */
export const HeroIsometricVisual: React.FC = () => {
  return (
    <div
      className="anim-float"
      style={{
        background: 'rgba(255,255,255,0.9)',
        border: '2.5px solid #0f172a',
        borderRadius: 20,
        boxShadow: '6px 6px 0 #0f172a',
        padding: 14,
      }}
    >
      <svg viewBox="0 0 460 320" width="100%" aria-label="コンピュータ内部データフローのアニメーション">
        <defs>
          <linearGradient id="cpuGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="memGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="hddGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c7d2fe" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>

        {/* アイソメトリック基板（マザーボード） */}
        <polygon points="230,28 438,148 230,268 22,148" fill="#f8fafc" stroke="#0f172a" strokeWidth="3" />
        <polygon points="22,148 230,268 230,284 22,164" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2.5" />
        <polygon points="438,148 230,268 230,284 438,164" fill="#94a3b8" stroke="#0f172a" strokeWidth="2.5" />

        {/* 基板上のグリッド線 */}
        <g stroke="#cbd5e1" strokeWidth="1" opacity="0.7">
          <line x1="126" y1="88" x2="334" y2="208" />
          <line x1="74" y1="118" x2="282" y2="238" />
          <line x1="334" y1="88" x2="126" y2="208" />
          <line x1="386" y1="118" x2="178" y2="238" />
        </g>

        {/* バス配線（シアン：アドレス/制御、アンバー：データ） */}
        <path id="path-cpu-mem" d="M168,118 L272,178" stroke="#0ea5e9" strokeWidth="4" fill="none" className="anim-dash" />
        <path id="path-mem-hdd" d="M298,168 L352,138" stroke="#f59e0b" strokeWidth="4" fill="none" className="anim-dash" />
        <path id="path-io-mem" d="M116,184 L232,184" stroke="#65a30d" strokeWidth="3.5" fill="none" className="anim-dash-fast" />

        {/* 動くパケット（シアン・アンバー・ライム） */}
        <circle r="6" fill="#0ea5e9" stroke="#0f172a" strokeWidth="1.5">
          <animateMotion dur="2s" repeatCount="indefinite" path="M168,118 L272,178 L168,118" />
        </circle>
        <circle r="6" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.5">
          <animateMotion dur="2.6s" repeatCount="indefinite" path="M298,168 L352,138 L298,168" />
        </circle>
        <circle r="5" fill="#84cc16" stroke="#0f172a" strokeWidth="1.5">
          <animateMotion dur="1.8s" repeatCount="indefinite" path="M116,184 L232,184" />
        </circle>

        {/* CPUブロック（左奥） */}
        <g transform="translate(106, 56)">
          <polygon points="60,0 120,34 60,68 0,34" fill="url(#cpuGrad)" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="0,34 60,68 60,96 0,62" fill="#0369a1" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="120,34 60,68 60,96 120,62" fill="#075985" stroke="#0f172a" strokeWidth="2.5" />
          <text x="60" y="39" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="900">CPU</text>
          <text x="60" y="54" textAnchor="middle" fill="#e0f2fe" fontSize="8.5" fontWeight="700">パイプライン</text>
        </g>

        {/* キャッシュ（CPU脇のミニキューブ） */}
        <g transform="translate(206, 94)">
          <polygon points="28,0 56,16 28,32 0,16" fill="#f472b6" stroke="#0f172a" strokeWidth="2" />
          <polygon points="0,16 28,32 28,48 0,32" fill="#db2777" stroke="#0f172a" strokeWidth="2" />
          <polygon points="56,16 28,32 28,48 56,32" fill="#be185d" stroke="#0f172a" strokeWidth="2" />
          <text x="28" y="20" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="900">L1/L2</text>
        </g>

        {/* 主記憶（DRAM・中央手前） */}
        <g transform="translate(226, 152)">
          <polygon points="50,0 100,28 50,56 0,28" fill="url(#memGrad)" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="0,28 50,56 50,80 0,52" fill="#d97706" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="100,28 50,56 50,80 100,52" fill="#b45309" stroke="#0f172a" strokeWidth="2.5" />
          <text x="50" y="33" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="900">主記憶</text>
          <text x="50" y="45" textAnchor="middle" fill="#78350f" fontSize="8.5" fontWeight="800">DRAM</text>
        </g>

        {/* 補助記憶/仮想メモリ（右奥） */}
        <g transform="translate(318, 92)">
          <polygon points="40,0 80,22 40,44 0,22" fill="url(#hddGrad)" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="0,22 40,44 40,74 0,52" fill="#4338ca" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="80,22 40,44 40,74 80,52" fill="#312e81" stroke="#0f172a" strokeWidth="2.5" />
          <text x="40" y="25" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="900">HDD</text>
          <text x="40" y="36" textAnchor="middle" fill="#e0e7ff" fontSize="7.5" fontWeight="700">仮想メモリ</text>
        </g>

        {/* I/O + DMA（左手前） */}
        <g transform="translate(68, 152)">
          <polygon points="38,0 76,22 38,44 0,22" fill="#bef264" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="0,22 38,44 38,66 0,44" fill="#65a30d" stroke="#0f172a" strokeWidth="2.5" />
          <polygon points="76,22 38,44 38,66 76,44" fill="#4d7c0f" stroke="#0f172a" strokeWidth="2.5" />
          <text x="38" y="26" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="900">I/O</text>
          <text x="38" y="37" textAnchor="middle" fill="#365314" fontSize="7.5" fontWeight="800">DMA / USB</text>
        </g>

        {/* 下部凡例 */}
        <g transform="translate(86, 294)">
          <circle cx="0" cy="4" r="5" fill="#0ea5e9" stroke="#0f172a" strokeWidth="1.2" />
          <text x="10" y="8" fontSize="11" fontWeight="800" fill="#0369a1">高速・制御・アドレス</text>
          <circle cx="152" cy="4" r="5" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.2" />
          <text x="162" y="8" fontSize="11" fontWeight="800" fill="#b45309">データ・大容量・補助記憶</text>
        </g>
      </svg>
    </div>
  );
};
