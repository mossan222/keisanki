import React, { useEffect } from 'react';
import { Lightbulb, Plus, X } from 'lucide-react';
import { DeepDiveItem } from '../../types/study';

interface DeepDiveButtonProps {
  label: string;
  onClick: () => void;
}

/** オレンジピル型の「＋ 深掘り」トリガーボタン */
export const DeepDiveButton: React.FC<DeepDiveButtonProps> = ({ label, onClick }) => {
  return (
    <button type="button" className="deepdive-trigger" onClick={onClick}>
      <span className="deepdive-plus" aria-hidden="true">
        <Plus size={15} strokeWidth={3} />
      </span>
      <span>{label.replace(/^[＋+]\s*/, '')}</span>
    </button>
  );
};

interface DeepDiveModalProps {
  item: DeepDiveItem | null;
  onClose: () => void;
}

/** 暗転オーバーレイ＋白角丸＋下端またぎオレンジ円形×ボタンのモーダル */
export const DeepDiveModal: React.FC<DeepDiveModalProps> = ({ item, onClose }) => {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const accentColor =
    item.accent === 'red'
      ? '#dc2626'
      : item.accent === 'cyan'
        ? '#0284c7'
        : item.accent === 'green'
          ? '#65a30d'
          : '#f97316';

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="dd-title">
      <div className="modal-card anim-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 10px',
                borderRadius: 999,
                background: accentColor,
                color: '#fff',
                fontSize: '0.76rem',
                fontWeight: 800,
              }}
            >
              <Lightbulb size={13} /> 深掘り解説
            </span>
            {item.subtitle && (
              <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
                {item.subtitle}
              </span>
            )}
          </div>

          <h3 id="dd-title" style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--ink)' }}>
            {item.title}
          </h3>

          {item.paragraphs.map((p, idx) => (
            <p key={idx} style={{ fontSize: '0.95rem', color: 'var(--ink-secondary)', lineHeight: 1.8 }}>
              {p}
            </p>
          ))}

          {item.bullets && item.bullets.length > 0 && (
            <ul
              style={{
                margin: 0,
                padding: '14px 18px 14px 34px',
                background: '#f8fafc',
                borderRadius: 12,
                border: '1.5px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: '0.9rem',
                fontWeight: 700,
              }}
            >
              {item.bullets.map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
          )}

          {item.tip && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: '#fff7ed',
                border: '1.5px solid #fb923c',
                fontSize: '0.88rem',
                fontWeight: 700,
                color: '#9a3412',
              }}
            >
              💡 {item.tip}
            </div>
          )}
        </div>

        <button
          type="button"
          className="modal-close-fab"
          onClick={onClose}
          aria-label="モーダルを閉じる"
        >
          <X size={24} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
};
