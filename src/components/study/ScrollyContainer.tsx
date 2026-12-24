import React, { useCallback, useEffect, useRef } from 'react';
import { computeActiveScrollyStep, computeScrollyAnchorY } from '../../utils/scrollyStep';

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

/**
 * スクロール連動（かつクリック・クイック切替対応）のスクローリーテリング・レイアウト。
 * - モバイルでは上部固定ビジュアル（図＋コンパクトな現在ステップ表示）が追従
 * - 連続した基準線（アンカーY座標）で判定することで一個飛ばしを防止
 */
export const ScrollyContainer: React.FC<ScrollyContainerProps> = ({
  steps,
  activeIndex,
  onStepChange,
  visual,
  themeColor,
}) => {
  const layoutRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIndexRef = useRef(activeIndex);
  const stickyTopRef = useRef(112);
  const manualLockScrollYRef = useRef<number | null>(null);
  const smoothScrollLockUntilRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  // stepRefs の長さを steps.length に揃える
  stepRefs.current.length = steps.length;

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  /** 追従ナビ・公式バーの実高さから sticky 上端オフセットを計算し、CSS変数へ反映する */
  const measureStickyTop = useCallback(() => {
    const navEl = document.querySelector<HTMLElement>('.sticky-nav');
    const formulaEl = document.querySelector<HTMLElement>('.sticky-formula-bar');
    const isStacked = window.innerWidth <= 860;
    const navH = navEl?.offsetHeight ?? 58;
    const formulaH = formulaEl?.offsetHeight ?? 0;
    const gap = isStacked ? 6 : 12;
    const rawTop = navH + formulaH + gap;
    const computedTop = isStacked
      ? Math.min(rawTop, Math.round(window.innerHeight * 0.38))
      : rawTop;

    stickyTopRef.current = computedTop;
    if (layoutRef.current) {
      layoutRef.current.style.setProperty('--scrolly-sticky-top', `${computedTop}px`);
    }
    return { stickyTop: computedTop, isStacked };
  }, []);

  /** 現在のスクロール位置と基準線からアクティブステップを再計算する */
  const evaluateActiveStep = useCallback(() => {
    const { stickyTop, isStacked } = measureStickyTop();

    // カード直接クリック直後の手動ロック（16px以上スクロールで解除）
    if (manualLockScrollYRef.current !== null) {
      if (Math.abs(window.scrollY - manualLockScrollYRef.current) < 16) {
        return;
      }
      manualLockScrollYRef.current = null;
    }

    // クイック切替ボタンのスムーススクロール中は誤戻りを防ぐ
    if (Date.now() < smoothScrollLockUntilRef.current) {
      return;
    }

    const validEls = stepRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (validEls.length === 0) return;

    const stickyBottom = stickyRef.current?.getBoundingClientRect().bottom ?? stickyTop;
    const anchorY = computeScrollyAnchorY({
      viewportHeight: window.innerHeight,
      stickyTop,
      stickyBottom,
      isStacked,
    });

    const rects = validEls.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    });

    const nextIdx = computeActiveScrollyStep(rects, anchorY);
    if (nextIdx !== activeIndexRef.current) {
      activeIndexRef.current = nextIdx;
      onStepChange(nextIdx);
    }
  }, [measureStickyTop, onStepChange]);

  const scheduleEvaluate = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      evaluateActiveStep();
    });
  }, [evaluateActiveStep]);

  useEffect(() => {
    measureStickyTop();
    evaluateActiveStep();

    window.addEventListener('scroll', scheduleEvaluate, { passive: true });
    window.addEventListener('resize', scheduleEvaluate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleEvaluate();
          })
        : null;

    if (resizeObserver) {
      const navEl = document.querySelector<HTMLElement>('.sticky-nav');
      const formulaEl = document.querySelector<HTMLElement>('.sticky-formula-bar');
      if (navEl) resizeObserver.observe(navEl);
      if (formulaEl) resizeObserver.observe(formulaEl);
      if (stickyRef.current) resizeObserver.observe(stickyRef.current);
    }

    return () => {
      window.removeEventListener('scroll', scheduleEvaluate);
      window.removeEventListener('resize', scheduleEvaluate);
      resizeObserver?.disconnect();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [steps.length, measureStickyTop, evaluateActiveStep, scheduleEvaluate]);

  /** ステップカード直接クリック時は即座に切り替え、微少スクロール中は維持する */
  const handleCardClick = (idx: number) => {
    manualLockScrollYRef.current = window.scrollY;
    smoothScrollLockUntilRef.current = 0;
    activeIndexRef.current = idx;
    onStepChange(idx);
  };

  /** 固定バーの番号ボタン押下時は該当カードが基準線付近に来るようスムーススクロールする */
  const handleQuickJump = (idx: number) => {
    const targetEl = stepRefs.current[idx];
    activeIndexRef.current = idx;
    manualLockScrollYRef.current = null;
    smoothScrollLockUntilRef.current = Date.now() + 700;
    onStepChange(idx);

    if (!targetEl) return;

    const { stickyTop, isStacked } = measureStickyTop();
    const stickyBottom = stickyRef.current?.getBoundingClientRect().bottom ?? stickyTop;
    const anchorY = computeScrollyAnchorY({
      viewportHeight: window.innerHeight,
      stickyTop,
      stickyBottom,
      isStacked,
    });
    const rect = targetEl.getBoundingClientRect();
    const cardCenterY = rect.top + rect.height / 2;
    const targetScrollY = Math.max(0, window.scrollY + (cardCenterY - anchorY));
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  const currentStep = steps[activeIndex] ?? steps[0];

  return (
    <div ref={layoutRef} className="scrolly-layout">
      <div ref={stickyRef} className="scrolly-sticky">
        {visual}
        {currentStep && (
          <div className="scrolly-status-bar" aria-live="polite">
            <div className="scrolly-status-current">
              <span
                className="scrolly-status-badge"
                style={{ background: themeColor }}
              >
                {currentStep.badge}
              </span>
              <span className="scrolly-status-title">{currentStep.title}</span>
            </div>
            <div className="scrolly-status-dots" role="tablist" aria-label="ステップ切り替え">
              {steps.map((step, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${step.badge} ${step.title}`}
                    className={`scrolly-status-dot ${isActive ? 'active' : ''}`}
                    style={
                      isActive
                        ? { background: themeColor, borderColor: themeColor, color: '#fff' }
                        : undefined
                    }
                    onClick={() => handleQuickJump(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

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
              style={isActive ? { borderColor: themeColor } : undefined}
              onClick={() => handleCardClick(idx)}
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
                    flexShrink: 0,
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
