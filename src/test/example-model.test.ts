import { describe, expect, it } from 'vitest';
import { applyExampleModel } from '../components/playground/example-model';

describe('example-model', () => {
  it('字符串规则把整个 payload 写入指定 key，且不改原配置对象', () => {
    const conf = { value: 'old', keep: 1 };
    const next = applyExampleModel({ change: 'value' }, 'change', 'new-val', conf);
    expect(next).toEqual({ value: 'new-val', keep: 1 });
    expect(conf.value).toBe('old');
  });

  it('对象规则支持 val 取值表达式与多个 target 依次合并', () => {
    const model = {
      select: [
        { key: 'currentId', val: '=currentId' },
        { key: 'checkedIds', val: '=checkedIds' },
      ],
    };
    const next = applyExampleModel(model, 'select', { currentId: 7, checkedIds: [1, 7] }, {});
    expect(next).toEqual({ currentId: 7, checkedIds: [1, 7] });
  });

  it('无匹配事件时返回 undefined，调用方保留原配置', () => {
    expect(applyExampleModel({ change: 'value' }, 'focus', {}, { a: 1 })).toBeUndefined();
  });
});
