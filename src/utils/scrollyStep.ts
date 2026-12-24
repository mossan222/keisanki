/** 各ステップカードのビューポート基準矩形（上下端） */
export interface StepRect {
  top: number;
  bottom: number;
}

/** スクロール連動の判定基準線（アンカーY座標）計算パラメータ */
export interface AnchorParams {
  /** ビューポートの高さ（px） */
  viewportHeight: number;
  /** sticky 要素が固定される上端オフセット（px） */
  stickyTop: number;
  /** sticky 要素の下端位置（px） */
  stickyBottom: number;
  /** モバイル等の縦積みレイアウトかどうか */
  isStacked: boolean;
}

/**
 * 現在のレイアウトに応じて、ステップ切り替えの基準線（アンカーY座標）を算出する。
 * - 縦積み（スマホ等）の場合：固定ビジュアルの下端から下の可視カード領域を基準にする
 * - 2カラム（デスクトップ）の場合：sticky 上端から下の可視領域を基準にする
 */
export function computeScrollyAnchorY({
  viewportHeight,
  stickyTop,
  stickyBottom,
  isStacked,
}: AnchorParams): number {
  if (isStacked) {
    const visibleStart = Math.min(Math.max(stickyBottom, stickyTop), viewportHeight * 0.68);
    return visibleStart + Math.max(24, (viewportHeight - visibleStart) * 0.28);
  }
  return stickyTop + Math.max(40, (viewportHeight - stickyTop) * 0.32);
}

/**
 * 各ステップカードの矩形と基準線（anchorY）から、アクティブにすべきステップ番号を返す。
 * 1つの連続した基準線判定にすることで、高速スクロールや上下往復時の一個飛ばしを防ぐ。
 */
export function computeActiveScrollyStep(rects: StepRect[], anchorY: number): number {
  if (rects.length === 0) return 0;

  const firstCenter = (rects[0].top + rects[0].bottom) / 2;
  if (firstCenter >= anchorY) return 0;

  const lastIdx = rects.length - 1;
  const lastCenter = (rects[lastIdx].top + rects[lastIdx].bottom) / 2;
  if (lastCenter <= anchorY) return lastIdx;

  // 基準線上に重なっているカードがあればそのインデックスを優先
  for (let i = 0; i < rects.length; i += 1) {
    if (rects[i].top <= anchorY && anchorY <= rects[i].bottom) {
      return i;
    }
  }

  // カード間のギャップにある場合は、中心が基準線に最も近いカードを選択
  let closestIdx = 0;
  let minDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < rects.length; i += 1) {
    const center = (rects[i].top + rects[i].bottom) / 2;
    const distance = Math.abs(center - anchorY);
    if (distance < minDistance) {
      minDistance = distance;
      closestIdx = i;
    }
  }
  return closestIdx;
}
