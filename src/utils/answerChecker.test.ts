import { describe, it, expect } from 'vitest';
import {
  checkTermAnswer,
  checkNumericAnswer,
  calcAddressSpace,
  calcHddCapacity,
  calcHddAccessTime,
  calcAddressing,
  calcCacheEffectiveTime,
  calcCacheHitRate,
  calcMips,
  calcPipelineStats,
} from './answerChecker';

describe('正誤判定ユーティリティ', () => {
  it('表記揺れ・全角半角・別名・語尾長音を正しく許容する', () => {
    expect(checkTermAnswer('　ｕｓｂ ', 'USB')).toBe(true);
    expect(checkTermAnswer('IEEE1284', 'IEEE 1284')).toBe(true);
    expect(checkTermAnswer('ライトバック方式', 'ライトバック', ['ライトバック方式'])).toBe(true);
    expect(checkTermAnswer('I／OマップトI／O', 'I/OマップトI/O')).toBe(true);
    expect(checkTermAnswer('プログラムカウンター', 'プログラムカウンタ')).toBe(true);
    expect(checkTermAnswer('命令デコーダー', '命令デコーダ')).toBe(true);
    expect(checkTermAnswer('アキュムレーター', 'アキュムレータ')).toBe(true);
    expect(checkTermAnswer('ー', 'なし', ['無し', '-', 'ー', '不要'])).toBe(true);
    expect(checkTermAnswer('不要', 'なし', ['無し', '-', 'ー', '不要'])).toBe(true);
    expect(checkTermAnswer('SRAM', 'DRAM')).toBe(false);
    expect(checkTermAnswer('', 'USB')).toBe(false);
  });

  it('数値と単位付き入力を正しく判定する', () => {
    expect(checkNumericAnswer('27 ms', 27)).toBe(true);
    expect(checkNumericAnswer('０．９', 0.9, 0.005)).toBe(true);
    expect(checkNumericAnswer('2,500,000', 2500000)).toBe(true);
    expect(checkNumericAnswer('26', 27)).toBe(false);
  });
});

describe('各回の公式計算ロジック（本番予告数値含む）', () => {
  it('第07回 問1：16bitアドレス・1語16bit', () => {
    const res = calcAddressSpace(16, 16);
    expect(res.addressCount).toBe(65536);
    expect(res.totalBytes).toBe(131072);
    expect(Math.round(res.kb)).toBe(131);
    expect(res.kib).toBe(128);
  });

  it('第08回 問2・練習3：ハードディスク記憶容量', () => {
    expect(calcHddCapacity(40, 60, 500, 5000).gb).toBe(6);
    expect(calcHddCapacity(50, 20, 1000, 4000).gb).toBe(4);
  });

  it('第08回 問4（★本番予告）：6000rpm・20ms・20kB/track・4kB → 27ms', () => {
    const res = calcHddAccessTime({ rpm: 6000, seekMs: 20, trackCapacityKB: 20, dataKB: 4 });
    expect(res.rotationMs).toBeCloseTo(10);
    expect(res.avgLatencyMs).toBeCloseTo(5);
    expect(res.transferMs).toBeCloseTo(2);
    expect(res.totalMs).toBeCloseTo(27);
  });

  it('第08回 問3 & 練習4：磁気ディスク平均アクセス時間', () => {
    const q3 = calcHddAccessTime({ rpm: 6000, seekMs: 10, transferRateMBps: 10, dataKB: 1 });
    expect(q3.totalMs).toBeCloseTo(15.1);
    const p4 = calcHddAccessTime({ rpm: 3000, seekMs: 15, trackCapacityKB: 25, dataKB: 5 });
    expect(p4.totalMs).toBeCloseTo(29);
  });

  it('第09回 問2（★本番予告）：opr=200, 基底=1000, PC=5', () => {
    const mem = {
      199: 202,
      200: 204,
      201: 205,
      202: 53,
      203: 199,
      204: 71,
      205: 201,
      1200: 203,
      1201: 1302,
    };
    const res = calcAddressing(200, 1000, 5, mem);
    expect(res.immediate.value).toBe(200);
    expect(res.direct.value).toBe(204);
    expect(res.indirect.ea).toBe(204);
    expect(res.indirect.value).toBe(71);
    expect(res.base.ea).toBe(1200);
    expect(res.base.value).toBe(203);
    expect(res.relative.ea).toBe(205);
    expect(res.relative.value).toBe(201);
  });

  it('第10回 問6（★本番予告）& 練習3 & MIPS計算', () => {
    expect(calcCacheHitRate(15, 10, 60)).toBeCloseTo(0.9);
    expect(calcCacheEffectiveTime(0.95, 10, 50)).toBeCloseTo(12);
    expect(calcMips(2, 0.8).instructionsPerSec).toBeCloseTo(2500000);
    expect(calcMips(2, 0.8).mips).toBeCloseTo(2.5);
    expect(calcMips(500, 2).mips).toBeCloseTo(250);
  });

  it('第12回 問2（★本番予告）・問1・練習3：パイプラインとCPI', () => {
    const q1 = calcPipelineStats(5, 5);
    expect(q1.totalClocks).toBe(9);
    expect(q1.cpi).toBeCloseTo(1.8);

    const q2 = calcPipelineStats(5, 20);
    expect(q2.totalClocks).toBe(24);
    expect(q2.cpi).toBeCloseTo(1.2);
    expect(q2.sequentialClocks).toBe(100);

    const p3 = calcPipelineStats(5, 100);
    expect(p3.totalClocks).toBe(104);
    expect(p3.cpi).toBeCloseTo(1.04);
    expect(p3.sequentialClocks).toBe(500);
  });
});
