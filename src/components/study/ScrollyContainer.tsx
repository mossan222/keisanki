import React, { useEffect, useRef } from 'react';

export interface ScrollyStep {
  id: string;
  badge: string;
  title: string;
  body: string;
}

interface ScrollyContainerProps {
  steps: ScrollyStep[];
  activeIndex: number;
  onStepChange: (index: number) => void;
  visual: React.ReactNode;
  themeColor: string;
}

/** スクロール連動（かつクリック手動切替対応）のスロークロリーテリング・レイアウト */
export const ScrollyContainer: React.FC<ScrollyContainerProps> = ({
  steps,
  activeIndex,
  onStepChange,
  visual,
  themeColor,
}) => {
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.stepIdx);
            if (Number.isInteger(idx)) {
              onStepChange(idx);
            }
          }
        });
      },
      { rootMargin: '-38% 0px -42% 0px', threshold: 0.1 },
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [steps.length, onStepChange]);

  return (
    <div className="scrolly-layout">
      <div className="scrolly-sticky">{visual}</div>
      <div className="scrolly-steps">
        {steps.map((step, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={step.id}
              ref={(el) => {
                stepRefs.current[idx] = el;
              }}
              data-step-idx={idx}
              className={`scrolly-step-card ${isActive ? 'active' : ''}`}
              onClick={() => onStepChange(idx)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 900,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: isActive ? themeColor : '#e2e8f0',
                    color: isActive ? '#fff' : '#334155',
                  }}
                >
                  {step.badge}
                </span>
                <strong style={{ fontSize: '0.96rem' }}>{step.title}</strong>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
                {step.body}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
