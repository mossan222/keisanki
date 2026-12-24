import { describe, expect, it } from 'vitest';
import { computeActiveScrollyStep, computeScrollyAnchorY, StepRect } from './scrollyStep';

/** 等間隔に並んだステップカード矩形を生成するテストヘルパー */
function buildStepRects(count: number, height: number, gap: number, scrollY: number, startTop = 400): StepRect[] {
  return Array.from({ length: count }, (_, idx) => {
    const top = startTop + idx * (height + gap) - scrollY;
    return { top, bottom: top + height };
  });
}

describe('scrollyStep', () => {
  it('上から下へ10px刻みでスクロールすると 0→1→2→3→4 と飛ばずに遷移する', () => {
    const anchorY = 480;
    const transitions: number[] = [];

    for (let scrollY = 0; scrollY <= 800; scrollY += 10) {
      const rects = buildStepRects(5, 110, 16, scrollY, 400);
      const idx = computeActiveScrollyStep(rects, anchorY);
      if (transitions.length === 0 || transitions[transitions.length - 1] !== idx) {
        transitions.push(idx);
      }
    }

    expect(transitions).toEqual([0, 1, 2, 3, 4]);
  });

  it('下から上へ10px刻みでスクロールすると 4→3→2→1→0 と飛ばずに戻る', () => {
    const anchorY = 480;
    const transitions: number[] = [];

    for (let scrollY = 800; scrollY >= 0; scrollY -= 10) {
      const rects = buildStepRects(5, 110, 16, scrollY, 400);
      const idx = computeActiveScrollyStep(rects, anchorY);
      if (transitions.length === 0 || transitions[transitions.length - 1] !== idx) {
        transitions.push(idx);
      }
    }

    expect(transitions).toEqual([4, 3, 2, 1, 0]);
  });

  it('カード間のギャップ上にあるときは中心が近い方のカードを選ぶ', () => {
    const rects: StepRect[] = [
      { top: 100, bottom: 210 }, // center 155
      { top: 226, bottom: 336 }, // center 281 (gap 210..226, midpoint 218)
      { top: 352, bottom: 462 }, // center 407
    ];

    expect(computeActiveScrollyStep(rects, 214)).toBe(0);
    expect(computeActiveScrollyStep(rects, 222)).toBe(1);
  });

  it('先頭より上なら0、末尾より下なら最終インデックス、空配列なら0を返す', () => {
    const rects: StepRect[] = [
      { top: 300, bottom: 410 },
      { top: 426, bottom: 536 },
      { top: 552, bottom: 662 },
    ];

    expect(computeActiveScrollyStep([], 300)).toBe(0);
    expect(computeActiveScrollyStep(rects, 50)).toBe(0);
    expect(computeActiveScrollyStep(rects, 900)).toBe(2);
  });

  it('モバイル縦積みの anchorY は固定ビジュアルの下端より下になる', () => {
    const anchorY = computeScrollyAnchorY({
      viewportHeight: 844,
      stickyTop: 108,
      stickyBottom: 340,
      isStacked: true,
    });

    expect(anchorY).toBeGreaterThan(340);
    expect(anchorY).toBeLessThan(844);
  });

  it('デスクトップ2カラムの anchorY は stickyTop より下になる', () => {
    const anchorY = computeScrollyAnchorY({
      viewportHeight: 800,
      stickyTop: 120,
      stickyBottom: 420,
      isStacked: false,
    });

    expect(anchorY).toBeGreaterThan(120);
    expect(anchorY).toBeLessThan(800);
  });
});
