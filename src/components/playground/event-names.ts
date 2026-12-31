import _ from 'lodash';

/**
 * 汇总一个组件应当监听的事件名：
 * - SFC `emits`：支持数组（取元素）与对象（取键名），过滤非字符串；
 * - 注册表 `comInfo.events`：过滤非字符串项（TiComImpl 对对象形式 emits 可能误存了值）；
 * - `exampleModel` 的键（若未提供则回退 ['change']）。
 */
export function collectComponentEventNames(comInfo: {
  com?: unknown;
  events?: unknown;
  exampleModel?: unknown;
}): string[] {
  const names = new Set<string>();

  const compEmits = (comInfo.com as { emits?: unknown } | undefined)?.emits;
  if (Array.isArray(compEmits)) {
    for (const n of compEmits) if (typeof n === 'string' && n) names.add(n);
  } else if (compEmits && typeof compEmits === 'object') {
    for (const k of Object.keys(compEmits)) if (k) names.add(k);
  }

  if (Array.isArray(comInfo.events)) {
    for (const n of comInfo.events) if (typeof n === 'string' && n) names.add(n);
  }

  const modelKeys = comInfo.exampleModel && typeof comInfo.exampleModel === 'object' ? _.keys(comInfo.exampleModel) : [];
  for (const n of modelKeys) if (n) names.add(n);
  if (modelKeys.length === 0 && names.size === 0) names.add('change');

  return [...names];
}
