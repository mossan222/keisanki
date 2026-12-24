import React, { useEffect, useState } from 'react';
import { ChevronUp } from 'lucide-react';

/** 画面右下に常駐する「トップへ戻る」ボタン */
export const ScrollToTop: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="scroll-top-btn"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="トップへ戻る"
    >
      <ChevronUp size={22} strokeWidth={2.5} />
    </button>
  );
};
