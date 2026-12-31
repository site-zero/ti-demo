import { computed, ref } from 'vue';
import { toSerializable } from './event-format';

export interface DemoEventEntry {
  id: number;
  time: string;
  timestamp: number;
  comType: string;
  eventName: string;
  /** 记录时刻的纯数据快照，避免后续引用变化或响应式依赖滞留 */
  payload: unknown;
}

export const EVENT_LOG_LIMIT = 50;

const _entries = ref<DemoEventEntry[]>([]);
let _seq = 0;

function _formatTime(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function useEventLog() {
  function record(comType: string, eventName: string, payload: unknown) {
    const now = new Date();
    const item: DemoEventEntry = {
      id: ++_seq,
      time: _formatTime(now),
      timestamp: now.getTime(),
      comType,
      eventName,
      payload: toSerializable(payload),
    };
    _entries.value = [item, ..._entries.value].slice(0, EVENT_LOG_LIMIT);
    return item;
  }

  function clear() {
    _entries.value = [];
  }

  return {
    entries: computed(() => _entries.value),
    latest: computed(() => _entries.value[0] || undefined),
    count: computed(() => _entries.value.length),
    record,
    clear,
  };
}
