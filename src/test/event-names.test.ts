import { describe, expect, it } from 'vitest';
import { collectComponentEventNames } from '../components/playground/event-names';

describe('collectComponentEventNames', () => {
  it('对象形式 emits 取键名而不是函数值', () => {
    const fn = () => true;
    const names = collectComponentEventNames({
      com: { emits: { click: fn, change: null } },
      events: [fn, null, 'custom'],
      exampleModel: { change: 'value' },
    });
    expect(names).toContain('click');
    expect(names).toContain('change');
    expect(names).toContain('custom');
    expect(names).not.toContain(String(fn));
  });

  it('数组形式 emits 与 exampleModel 键合并去重', () => {
    const names = collectComponentEventNames({
      com: { emits: ['click', 'input'] },
      exampleModel: { change: 'value' },
    });
    expect(names.sort()).toEqual(['change', 'click', 'input']);
  });
});
