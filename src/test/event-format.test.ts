import { describe, expect, it } from 'vitest';
import { formatPayloadDetail, summarizePayload, toSerializable } from '../stores/event-format';

describe('event-format', () => {
  it('Map / Set / BigInt / Date 可转为普通可序列化数据', () => {
    const data = {
      m: new Map<string, unknown>([['a', 1]]),
      s: new Set([1, 2]),
      b: 10n,
      d: new Date('2026-12-31T00:00:00.000Z'),
    };
    const plain = toSerializable(data) as Record<string, unknown>;
    expect(plain.m).toEqual({ a: 1 });
    expect(plain.s).toEqual([1, 2]);
    expect(plain.b).toBe('10n');
    expect(plain.d).toBe('2026-12-31T00:00:00.000Z');
    expect(() => formatPayloadDetail(data)).not.toThrow();
  });

  it('循环引用标记为 [Circular]，但重复共享的非循环对象不误判', () => {
    const shared = { x: 1 };
    const obj: Record<string, unknown> = { a: shared, b: shared };
    obj.self = obj;
    const plain = toSerializable(obj) as Record<string, unknown>;
    expect(plain.a).toEqual({ x: 1 });
    expect(plain.b).toEqual({ x: 1 });
    expect(plain.self).toBe('[Circular]');
  });

  it('超大 payload 按字符阈值截断并带省略号，短 payload 不截断', () => {
    const short = summarizePayload({ v: 'abc' }, 120);
    expect(short.truncated).toBe(false);
    expect(short.text).toContain('abc');

    const big = summarizePayload({ text: 'x'.repeat(500), nested: { n: 1 } }, 120);
    expect(big.truncated).toBe(true);
    expect(big.text.length).toBe(120);
    expect(big.text.endsWith('…')).toBe(true);
    expect(big.fullLength).toBeGreaterThan(120);
  });

  it('payload 为 undefined / null 时摘要与详情都不抛错', () => {
    expect(formatPayloadDetail(undefined)).toBe('undefined');
    expect(formatPayloadDetail(null)).toBe('null');
    expect(() => summarizePayload(undefined)).not.toThrow();
    expect(() => summarizePayload(null)).not.toThrow();
  });

  it('多行格式化被压缩成单行摘要', () => {
    const s = summarizePayload({ a: 1, b: [1, 2, 3] });
    expect(s.text).not.toContain('\n');
  });
});
