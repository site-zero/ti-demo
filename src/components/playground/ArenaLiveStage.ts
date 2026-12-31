import { TiComRace, Vars, tiCheckComponent } from '@site0/tijs';
import { PropType, defineComponent, h } from 'vue';

/**
 * 各 race 在预览视口内的默认 liveStyle（作用于内嵌包裹盒 .play-live-box）。
 * 组件 meta 自带的 liveStyle 会按属性覆盖这里的默认值。
 */
export function getDefaultLiveStyleByRace(race: string | undefined): Vars {
  switch (race) {
    case TiComRace.INPUT:
      // 输入框类自身常无固有宽度，给一个居中的弹性宽度盒；紧凑小控件由 meta liveStyle 或内联宽度收缩
      return { width: '80%', minWidth: '200px', maxWidth: '480px', boxSizing: 'border-box' };
    case TiComRace.ACTION:
      return { width: '80%', minWidth: '160px', maxWidth: '480px', boxSizing: 'border-box' };
    case TiComRace.TILE:
      // 图标/标签等小片控件有固有尺寸，宽度自适应并由外层 flex 居中；需要铺满的控件在 meta 里声明 width/height
      return { maxWidth: '100%', maxHeight: '100%', boxSizing: 'border-box' };
    case TiComRace.VIEW:
    case TiComRace.EDIT:
    case TiComRace.SHELF:
      // 大视图 / 编辑器 / 布局容器默认占满视口内容区，meta 的 maxWidth 等可覆盖宽度并由外层居中
      return { width: '100%', height: '100%', boxSizing: 'border-box' };
    case TiComRace.PLAY:
      return { width: '100%', height: '100%', boxSizing: 'border-box' };
    default:
      return { maxWidth: '100%', boxSizing: 'border-box' };
  }
}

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
      const targetInfo = tiCheckComponent(props.targetType);
      const targetCom = targetInfo.com;

      // 外层 .play-live-con：铺满视口 main，并负责把内嵌盒居中
      const liveConStyle: Vars = {
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
      };
      // 内层 .play-live-box：race 默认 liveStyle 打底，meta liveStyle 按属性覆盖
      const liveBoxStyle: Vars = {
        ...getDefaultLiveStyleByRace(targetInfo.race),
        ...((targetInfo.liveStyle as Vars | undefined) || {}),
      };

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

      return h('div', { class: 'play-live-con', style: liveConStyle }, [
        h('div', { class: 'play-live-box', style: liveBoxStyle }, [h(targetCom as never, vnodeProps)]),
      ]);
    };
  },
});
