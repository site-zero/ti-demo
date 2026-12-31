import JSON5 from 'json5';

/**
 * 将任意运行时 payload 转成可安全序列化的纯数据快照：
 * - Map -> 普通对象，Set -> 数组；
 * - 循环引用标记为 "[Circular]"（按祖先链判定，共享子对象不误判）；
 * - 函数 / Symbol / BigInt / DOM 节点转为简短可读描述，异常 getter 容错跳过。
 */
export function toSerializable(value: unknown, seen: WeakSet<object> = new WeakSet()): unknown {
  if (value === null || value === undefined) return value;
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return value;
  if (type === 'number') return Number.isFinite(value as number) ? value : String(value);
  if (type === 'bigint') return `${String(value)}n`;
  if (type === 'function') return `[Function ${(value as { name?: string }).name || 'anonymous'}]`;
  if (type === 'symbol') return String(value);
  if (typeof Element !== 'undefined' && value instanceof Element) {
    return `[Element <${value.tagName.toLowerCase()}>]`;
  }

  const obj = value as object;
  if (seen.has(obj)) return '[Circular]';
  seen.add(obj);
  try {
    if (obj instanceof Map) {
      const out: Record<string, unknown> = {};
      for (const [k, v] of obj.entries()) {
        out[typeof k === 'string' ? k : String(k)] = toSerializable(v, seen);
      }
      return out;
    }
    if (obj instanceof Set) {
      return Array.from(obj.values(), (v) => toSerializable(v, seen));
    }
    if (Array.isArray(obj)) {
      return obj.map((item) => toSerializable(item, seen));
    }
    if (obj instanceof Date) {
      return Number.isNaN(obj.getTime()) ? 'Invalid Date' : obj.toISOString();
    }
    if (obj instanceof Error) {
      return `[Error ${obj.name}: ${obj.message}]`;
    }
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(obj)) {
      try {
        out[key] = toSerializable((obj as Record<string, unknown>)[key], seen);
      } catch {
        out[key] = '[Unserializable]';
      }
    }
    return out;
  } finally {
    seen.delete(obj);
  }
}

/** 格式化完整 payload（JSON5、带缩进），保证极端对象也不抛错。 */
export function formatPayloadDetail(payload: unknown): string {
  try {
    const out = JSON5.stringify(toSerializable(payload), null, 2);
    return typeof out === 'string' ? out : String(out ?? payload ?? 'undefined');
  } catch {
    return String(payload);
  }
}

export interface PayloadSummary {
  text: string;
  fullLength: number;
  truncated: boolean;
}

/** 生成单行摘要：压缩空白后按字符上限截断。 */
export function summarizePayload(payload: unknown, maxLength = 120): PayloadSummary {
  const compact = formatPayloadDetail(payload).replace(/\s+/g, ' ').trim();
  if (compact.length <= maxLength) {
    return { text: compact, fullLength: compact.length, truncated: false };
  }
  const keep = Math.max(1, maxLength - 1);
  return { text: `${compact.slice(0, keep)}…`, fullLength: compact.length, truncated: true };
}
