/**
 * 計算機工学I（OD50）正誤判定・各回計算ロジック集
 * シミュレータUIとユニットテストの両方から利用する純粋関数群
 */

/** 全角英数字・記号を半角に正規化し、前後・内部空白と記号揺れを除去 */
export function normalizeText(input: string): string {
  return input
    .trim()
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/　/g, ' ')
    .replace(/\s+/g, '')
    .replace(/[／]/g, '/')
    .replace(/[‐‑–—－]/g, '-')
    .replace(/[・．。、,]/g, '')
    .toLowerCase();
}

/** 語尾の長音（「カウンター」⇔「カウンタ」等）を吸収する比較キー */
function stripTrailingMacron(s: string): string {
  return s.replace(/ー+$/g, '');
}

/** 用語記述・穴埋めテキストの正誤判定（別名許容・語尾長音ゆれ・表記揺れ対応） */
export function checkTermAnswer(userInput: string, expected: string, accept: string[] = []): boolean {
  const normUser = normalizeText(userInput);
  if (!normUser) return false;
  const userNoMacron = stripTrailingMacron(normUser);
  const candidates = [expected, ...accept].map(normalizeText);
  return candidates.some((c) => c === normUser || (userNoMacron.length >= 2 && stripTrailingMacron(c) === userNoMacron));
}

/** 数値入力文字列から単位やカンマを除去して数値へ変換 */
export function parseNumericInput(input: string): number | null {
  const cleaned = input
    .trim()
    .replace(/[０-９．－]/g, (ch) => {
      if (ch === '．') return '.';
      if (ch === '－') return '-';
      return String.fromCharCode(ch.charCodeAt(0) - 0xfee0);
    })
    .replace(/,/g, '')
    .replace(/[^\d.-]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/** 数値回答の正誤判定（許容誤差対応） */
export function checkNumericAnswer(userInput: string, expected: number, tolerance = 0.001): boolean {
  const parsed = parseNumericInput(userInput);
  if (parsed === null) return false;
  return Math.abs(parsed - expected) <= tolerance;
}

/* ===========================
 * 第07回：アドレス空間の大きさ
 * =========================== */
export interface AddressSpaceResult {
  addressCount: number;
  totalBytes: number;
  kb: number;
  kib: number;
}

export function calcAddressSpace(addressBits: number, wordBits: number): AddressSpaceResult {
  const addressCount = Math.pow(2, addressBits);
  const bytesPerWord = wordBits / 8;
  const totalBytes = addressCount * bytesPerWord;
  return {
    addressCount,
    totalBytes,
    kb: totalBytes / 1000,
    kib: totalBytes / 1024,
  };
}

/* ===========================
 * 第08回：HDD記憶容量 & 平均アクセス時間
 * =========================== */
export function calcHddCapacity(
  sectorsPerTrack: number,
  tracksPerCylinder: number,
  cylinders: number,
  sectorBytes: number,
): { bytesPerTrack: number; totalBytes: number; gb: number } {
  const bytesPerTrack = sectorsPerTrack * sectorBytes;
  const totalBytes = bytesPerTrack * tracksPerCylinder * cylinders;
  return {
    bytesPerTrack,
    totalBytes,
    gb: totalBytes / 1e9,
  };
}

export interface HddAccessTimeResult {
  seekMs: number;
  rotationMs: number;
  avgLatencyMs: number;
  transferRateKBPerMs: number;
  transferMs: number;
  totalMs: number;
}

export function calcHddAccessTime(params: {
  rpm: number;
  seekMs: number;
  dataKB: number;
  trackCapacityKB?: number;
  transferRateMBps?: number;
}): HddAccessTimeResult {
  const rotationMs = (60 / params.rpm) * 1000;
  const avgLatencyMs = rotationMs / 2;
  const transferRateKBPerMs =
    params.transferRateMBps !== undefined
      ? params.transferRateMBps // 1 MB/s = 1000 kB / 1000 ms = 1 kB/ms
      : (params.trackCapacityKB ?? 0) / rotationMs;
  const transferMs = transferRateKBPerMs > 0 ? params.dataKB / transferRateKBPerMs : 0;
  const totalMs = params.seekMs + avgLatencyMs + transferMs;
  return {
    seekMs: params.seekMs,
    rotationMs,
    avgLatencyMs,
    transferRateKBPerMs,
    transferMs,
    totalMs,
  };
}

/* ===========================
 * 第09回：アドレッシング計算
 * =========================== */
export interface AddressingCalcOutput {
  immediate: { ea: null; value: number };
  direct: { ea: number; value: number | null };
  indirect: { ea: number | null; value: number | null };
  base: { ea: number; value: number | null };
  relative: { ea: number; value: number | null };
}

export function calcAddressing(
  opr: number,
  baseReg: number,
  pc: number,
  memoryMap: Record<number, number>,
): AddressingCalcOutput {
  const directVal = memoryMap[opr] ?? null;
  const indirectEa = directVal;
  const indirectVal = indirectEa !== null ? (memoryMap[indirectEa] ?? null) : null;
  const baseEa = opr + baseReg;
  const relEa = opr + pc;
  return {
    immediate: { ea: null, value: opr },
    direct: { ea: opr, value: directVal },
    indirect: { ea: indirectEa, value: indirectVal },
    base: { ea: baseEa, value: memoryMap[baseEa] ?? null },
    relative: { ea: relEa, value: memoryMap[relEa] ?? null },
  };
}

/* ===========================
 * 第10回：キャッシュ・CPI・MIPS
 * =========================== */
export function calcCacheEffectiveTime(hitRate: number, tcNs: number, tmNs: number): number {
  return hitRate * tcNs + (1 - hitRate) * tmNs;
}

export function calcCacheHitRate(teNs: number, tcNs: number, tmNs: number): number | null {
  if (tmNs === tcNs) return null;
  return (tmNs - teNs) / (tmNs - tcNs);
}

export function calcMips(freqMHz: number, cpi: number): { instructionsPerSec: number; mips: number } {
  const instructionsPerSec = (freqMHz * 1e6) / cpi;
  return {
    instructionsPerSec,
    mips: instructionsPerSec / 1e6,
  };
}

/* ===========================
 * 第12回：パイプライン・CPI
 * =========================== */
export interface PipelineStats {
  totalClocks: number;
  cpi: number;
  sequentialClocks: number;
  speedup: number;
}

export function calcPipelineStats(stages: number, instructions: number, clocksPerStage = 1): PipelineStats {
  const totalClocks = stages * clocksPerStage + Math.max(0, instructions - 1) * clocksPerStage;
  const cpi = instructions > 0 ? totalClocks / instructions : 0;
  const sequentialClocks = stages * instructions * clocksPerStage;
  const speedup = totalClocks > 0 ? sequentialClocks / totalClocks : 0;
  return { totalClocks, cpi, sequentialClocks, speedup };
}
