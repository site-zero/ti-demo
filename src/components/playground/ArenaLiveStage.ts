import { Vars, tiCheckComponent } from '@site0/tijs';
import { PropType, defineComponent, h } from 'vue';

/**
 * 演示控件捕获舞台：
 * Vue 运行时执行 emit(event, ...args) 时直接从 instance.vnode.props 查 `on<Event>` 处理器，
 * 与组件是否静态声明 `emits` 无关（部分组件泛型签名 emits 编译为空，导致按声明绑定漏事件）。
 * 这里用 Proxy 按需提供 `on<Event>` 监听器（仅拦截 `on` + 大写字母的键，排除 vnode 生命周期钩子），
 * 从而完整捕获组件通过 emit() 发出的所有消息。
 */
export const ArenaLiveStage = defineComponent({
  name: 'TiDemoLiveStage',
  // 关闭 fallthrough attrs 合并，防止 Vue mergeProps 将 vnodeProps Proxy 摊平成普通对象
  inheritAttrs: false,
  props: {
    targetType: { type: String, required: true },
    targetConf: { type: Object as PropType<Vars>, default: () => ({}) },
    onEvent: {
      type: Function as PropType<(eventName: string, payload: unknown) => void>,
      default: undefined,
    },
  },
  setup(props) {
    const handlerCache = new Map<string, (...args: unknown[]) => void>();

    return () => {
      const targetCom = tiCheckComponent(props.targetType).com;
      const baseProps: Record<string, unknown> = { ...props.targetConf };

      const vnodeProps = new Proxy(baseProps, {
        get(target, prop, receiver) {
          if (typeof prop !== 'string') {
            return Reflect.get(target, prop, receiver);
          }
          const isListenerKey =
            prop.startsWith('on') &&
            prop.length > 2 &&
            prop[2] !== prop[2].toLowerCase() &&
            !/^onVnode/i.test(prop) &&
            !prop.endsWith('Modifiers') &&
            // Vue emit 会额外查询 onXxxOnce 查找 .once 监听器；若一并拦截会把一次事件记成两次
            !prop.endsWith('Once') &&
            prop !== 'onSub_block' &&
            prop !== 'on_sub_block' &&
            prop !== 'onSubBlock';

          if (!isListenerKey) {
            return Reflect.get(target, prop, receiver);
          }

          let fn = handlerCache.get(prop);
          if (!fn) {
            const raw = prop.slice(2);
            const eventName = raw.charAt(0).toLowerCase() + raw.slice(1);
            fn = (...args: unknown[]) => {
              const payload = args.length === 1 ? args[0] : args.length === 0 ? null : args;
              props.onEvent?.(eventName, payload);
            };
            handlerCache.set(prop, fn);
          }
          return fn;
        },
      });

      return h(targetCom as never, vnodeProps);
    };
  },
});
