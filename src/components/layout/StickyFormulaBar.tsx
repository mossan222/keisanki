import React, { useState } from 'react';
import { BookMarked, ChevronDown, ChevronUp } from 'lucide-react';
import { FormulaItem } from '../../types/study';

interface StickyFormulaBarProps {
  lectureLabel: string;
  formulas: FormulaItem[];
  themeColor: string;
}

/** スクロール中にナビ直下に追従表示されるミニ公式カード（スマホ初期折りたたみ） */
export const StickyFormulaBar: React.FC<StickyFormulaBarProps> = ({
  lectureLabel,
  formulas,
  themeColor,
}) => {
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 768,
  );

  if (formulas.length === 0) return null;

  return (
    <div className="sticky-formula-bar" style={{ ['--chapter-color' as string]: themeColor }}>
      <div className="sticky-formula-card">
        <span className="sticky-formula-label">
          <BookMarked size={13} />
          {lectureLabel} 重要公式
        </span>

        {!collapsed && (
          <div className="sticky-formula-list">
            {formulas.map((f) => (
              <span key={f.label} className="sticky-formula-chip">
                <strong style={{ color: themeColor }}>{f.label}:</strong> {f.formula}
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          className="sticky-formula-toggle"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? '公式を見る' : '公式を折りたたむ'}
        >
          {collapsed ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              公式を見る <ChevronDown size={13} />
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              閉じる <ChevronUp size={13} />
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
