import { TiComExampleModelTarget, Tmpl, Util, Vars } from '@site0/tijs';
import _ from 'lodash';

type ExampleModel = Record<string, TiComExampleModelTarget | TiComExampleModelTarget[]>;

/**
 * 根据组件 exampleModel 规则，把一次事件 payload 合并进当前示例配置。
 * 不修改传入的 currentConf，返回新配置对象；无匹配规则时返回 undefined。
 */
export function applyExampleModel(
  model: unknown,
  eventName: string,
  payload: any,
  currentConf?: Vars,
): Vars | undefined {
  if (_.isFunction(model)) {
    (model as (eventName: string, payload: unknown) => void)(eventName, payload);
    return undefined;
  }

  const target = ((model ?? {}) as ExampleModel)[eventName];
  if (!target) return undefined;

  const next: Vars = _.cloneDeep(currentConf ?? {});
  const targets: TiComExampleModelTarget[] = _.concat(target);

  for (const item of targets) {
    if (_.isFunction(item)) {
      const customNext = item(payload, next);
      if (customNext) _.assign(next, customNext);
      continue;
    }

    let scopedData: Vars = next;
    let updateMode: 'assign' | 'merge' = 'assign';
    const delta: Vars = {};

    if (_.isString(item)) {
      const key = Tmpl.exec(item, payload);
      _.set(delta, key, payload);
    } else if (item && typeof item === 'object') {
      const key = Tmpl.exec(item.key, payload);
      let val: unknown = Util.explainObj(payload, item.val, {
        jsValue: {
          autoNum: false,
          autoBool: false,
          autoJson: false,
          autoDate: false,
        },
      });
      if (item.mode) updateMode = item.mode;
      if (item.scope) {
        const scope = Tmpl.exec(item.scope, payload);
        scopedData = _.get(next, scope) as Vars;
      }
      if (val instanceof Map) {
        val = Util.mapToObj(val);
      }
      if (key === '...') {
        _.assign(delta, val);
      } else {
        _.set(delta, key, val);
      }
    }

    if (!scopedData) continue;
    if (updateMode === 'assign') {
      _.assign(scopedData, delta);
    } else {
      _.merge(scopedData, delta);
    }
  }

  return next;
}
