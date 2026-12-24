import React, { useState } from 'react';
import { Eye, EyeOff, Star } from 'lucide-react';
import { TermTableData } from '../../types/study';

interface TermTableProps {
  data: TermTableData;
  themeColor: string;
}

/** 赤シート暗記モード付きの用語暗記表・対比表（スマホは縦型カード表示で列潰れ解消） */
export const TermTable: React.FC<TermTableProps> = ({ data, themeColor }) => {
  const [redSheet, setRedSheet] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const toggleReveal = (key: string) => {
    setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleMode = () => {
    setRedSheet((prev) => !prev);
    setRevealed({});
  };

  return (
    <div className="term-table-wrap">
      <div className="term-table-head">
        <div style={{ minWidth: 0, flex: '1 1 200px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 20,
                borderRadius: 4,
                background: themeColor,
                flexShrink: 0,
              }}
            />
            <span>{data.title}</span>
          </h3>
          {data.subtitle && (
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 2 }}>{data.subtitle}</p>
          )}
        </div>

        <button
          type="button"
          className="btn btn-sm"
          style={{
            background: redSheet ? '#dc2626' : '#fff',
            color: redSheet ? '#fff' : '#dc2626',
            borderColor: '#dc2626',
            flexShrink: 0,
          }}
          onClick={toggleMode}
        >
          {redSheet ? <Eye size={14} /> : <EyeOff size={14} />}
          {redSheet ? '赤シート解除' : '赤シート暗記'}
        </button>
      </div>

      {/* PC向けテーブル表示 */}
      <div className="term-table-scroll term-table-desktop">
        <table className="term-table">
          <thead>
            <tr>
              {data.headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rIdx) => {
              const termKey = `${rIdx}-term`;
              return (
                <tr key={row.term}>
                  <td
                    className={redSheet ? 'red-sheet-cell' : undefined}
                    onClick={() => redSheet && toggleReveal(termKey)}
                    style={{ fontWeight: 800, whiteSpace: 'nowrap' }}
                  >
                    <span className={redSheet ? `red-sheet-mask ${revealed[termKey] ? 'revealed' : ''}` : undefined}>
                      {row.important && !redSheet && (
                        <Star
                          size={12}
                          fill="#f59e0b"
                          color="#b45309"
                          style={{ marginRight: 5, verticalAlign: 'middle' }}
                        />
                      )}
                      {row.term}
                    </span>
                    {row.sub && (
                      <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                        {row.sub}
                      </div>
                    )}
                  </td>
                  {row.cells.map((cell, cIdx) => {
                    const shouldMask = redSheet && row.maskCols?.includes(cIdx + 1);
                    const cellKey = `${rIdx}-${cIdx}`;
                    return (
                      <td
                        key={cIdx}
                        className={shouldMask ? 'red-sheet-cell' : undefined}
                        onClick={() => shouldMask && toggleReveal(cellKey)}
                      >
                        {shouldMask ? (
                          <span className={`red-sheet-mask ${revealed[cellKey] ? 'revealed' : ''}`}>
                            {cell}
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* スマホ向け縦型カード表示 */}
      <div className="term-cards-mobile">
        {data.rows.map((row, rIdx) => {
          const termKey = `m-${rIdx}-term`;
          return (
            <div key={row.term} className="term-mobile-card">
              <div
                className={`term-mobile-head ${redSheet ? 'red-sheet-cell' : ''}`}
                onClick={() => redSheet && toggleReveal(termKey)}
              >
                <span className={redSheet ? `red-sheet-mask ${revealed[termKey] ? 'revealed' : ''}` : undefined}>
                  {row.important && !redSheet && (
                    <Star
                      size={13}
                      fill="#f59e0b"
                      color="#b45309"
                      style={{ marginRight: 5, verticalAlign: 'middle' }}
                    />
                  )}
                  {row.term}
                </span>
                {row.sub && (
                  <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                    {row.sub}
                  </span>
                )}
              </div>
              {row.cells.map((cell, cIdx) => {
                const label = data.headers[cIdx + 1];
                const shouldMask = redSheet && row.maskCols?.includes(cIdx + 1);
                const cellKey = `m-${rIdx}-${cIdx}`;
                return (
                  <div
                    key={cIdx}
                    className={`term-mobile-row ${shouldMask ? 'red-sheet-cell' : ''}`}
                    onClick={() => shouldMask && toggleReveal(cellKey)}
                  >
                    {label && <span className="term-mobile-row-label">{label}：</span>}
                    {shouldMask ? (
                      <span className={`red-sheet-mask ${revealed[cellKey] ? 'revealed' : ''}`}>{cell}</span>
                    ) : (
                      <span>{cell}</span>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {data.note && (
        <div
          style={{
            padding: '10px 14px',
            background: '#fffbeb',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            color: '#92400e',
          }}
        >
          <strong>補足：</strong>
          {data.note}
        </div>
      )}
    </div>
  );
};
