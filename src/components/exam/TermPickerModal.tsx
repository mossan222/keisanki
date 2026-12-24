import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { OFFICIAL_GLOSSARY } from '../../data/glossary';

interface TermPickerModalProps {
  open: boolean;
  readOnly?: boolean;
  onSelect: (term: string) => void;
  onClose: () => void;
}

/** テスト対策PDF p.3 公式＜用語群＞（全81語）から検索・ワンクリック入力または閲覧確認できるモーダル */
export const TermPickerModal: React.FC<TermPickerModalProps> = ({
  open,
  readOnly = false,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | 'eng' | 'katakana' | 'kanji_num'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICIAL_GLOSSARY.filter((entry) => {
      if (cat !== 'all' && entry.category !== cat) return false;
      if (!q) return true;
      return entry.term.toLowerCase().includes(q) || entry.shortDef.toLowerCase().includes(q);
    });
  }, [query, cat]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="公式用語群ピッカー">
      <div className="modal-card anim-modal" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-body" style={{ paddingBottom: 42 }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>
              {readOnly ? '公式＜用語群＞全81語（確認用）' : '公式＜用語群＞全81語から選択'}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              {readOnly
                ? 'テスト対策資料 p.3 に掲載された公式用語群です（閲覧専用）。'
                : 'テスト対策資料 p.3 に掲載された用語群です（クリックで回答欄に入力）。'}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 0 }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
              <input
                type="text"
                className="field-input"
                style={{ width: '100%', paddingLeft: 32, fontSize: '0.88rem' }}
                placeholder="用語や意味で検索..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="sim-tabs">
              {([
                ['all', 'すべて'],
                ['eng', '英字'],
                ['katakana', 'カタカナ'],
                ['kanji_num', '漢字・数字'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`sim-tab ${cat === key ? 'active' : ''}`}
                  onClick={() => setCat(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
              gap: 8,
              flex: 1,
              minHeight: 160,
              maxHeight: '48vh',
              overflowY: 'auto',
              paddingRight: 2,
            }}
          >
            {filtered.map((entry) =>
              readOnly ? (
                <div
                  key={entry.term}
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: '1.5px solid #cbd5e1',
                    background: '#f8fafc',
                  }}
                >
                  <div style={{ fontWeight: 900, fontSize: '0.86rem', color: '#0f172a' }}>{entry.term}</div>
                  <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: 2 }}>{entry.shortDef}</div>
                </div>
              ) : (
                <button
                  key={entry.term}
                  type="button"
                  onClick={() => {
                    onSelect(entry.term);
                    onClose();
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: '1.5px solid #cbd5e1',
                    background: '#f8fafc',
                  }}
                >
                  <div style={{ fontWeight: 900, fontSize: '0.86rem', color: '#0f172a' }}>{entry.term}</div>
                  <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: 2 }}>{entry.shortDef}</div>
                </button>
              ),
            )}
          </div>
        </div>

        <button type="button" className="modal-close-fab" onClick={onClose} aria-label="閉じる">
          <X size={24} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
};
