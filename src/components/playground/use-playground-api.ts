import {
  BUS_KEY,
  EmitAdaptor,
  EmitAdaptorEvent,
  I18n,
  StrOptionItem,
  TiAppBus,
  Vars,
  tiCheckComponent,
} from '@site0/tijs';
import JSON5 from 'json5';
import _ from 'lodash';
import { computed, inject, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useEventLog } from '../../stores/event-log';
import { applyExampleModel } from './example-model';
import { PlaygroundProps } from './playground-types';

export type PlaygroundApi = ReturnType<typeof usePlaygroundApi>;

export function usePlaygroundApi(props: PlaygroundProps) {
  const router = useRouter();
  const bus = inject<TiAppBus | undefined>(BUS_KEY, undefined);
  const eventLog = useEventLog();

  const comInfo = computed(() => tiCheckComponent(props.comType));
  const exampleName = computed(() => props.example || comInfo.value.defaultProps || 'simple');

  const configVar = ref<Vars>({});
  const configText = ref<string>('{}');

  function setConfig(conf: Vars) {
    configVar.value = conf;
    configText.value = JSON5.stringify(conf, null, 2);
  }

  function onComConfChange(input: string | Vars) {
    if (_.isString(input)) {
      try {
        configVar.value = JSON5.parse(input) as Vars;
      } catch (err) {
        console.warn('onComConfChange parse error', err);
        return;
      }
      configText.value = input;
    } else {
      setConfig(input || {});
    }
  }

  function dispatchEvent(fallbackName: string, event: EmitAdaptorEvent | unknown) {
    const ev = (event ?? {}) as { eventName?: string; data?: unknown };
    const eventName = ev.eventName || fallbackName;
    const payload = ev.data;

    // 1. 记录到底栏事件中心（只收当前演示控件的事件，天然排除总线内部消息）
    eventLog.record(props.comType, eventName, payload);
    // 2. 保持原有总线广播行为
    bus?.emit(eventName, payload);
    // 3. 按 exampleModel 回写示例配置
    const nextConf = applyExampleModel(comInfo.value.exampleModel, eventName, payload, configVar.value);
    if (nextConf !== undefined) {
      setConfig(nextConf);
    }
  }

  function getLiveEventHandlers() {
    const handlers: Record<string, EmitAdaptor> = {};
    const names = new Set<string>([
      ..._.keys(comInfo.value.exampleModel ?? { change: 'value' }),
      ...(comInfo.value.events || []),
    ]);
    for (const name of names) {
      handlers[name] = (event: EmitAdaptorEvent) => dispatchEvent(name, event);
    }
    return handlers;
  }

  function getExampleOptions() {
    const re: StrOptionItem[] = [];
    for (const ex of comInfo.value.exampleProps || []) {
      re.push({ value: ex.name, text: ex.text ? I18n.text(ex.text) : ex.name });
    }
    return re;
  }

  function loadExampleProps() {
    const ex = _.find(comInfo.value.exampleProps, (e) => e.name === exampleName.value);
    let config: Vars = {};
    if (!ex) {
      config = {};
    } else if (_.isFunction(ex.comConf)) {
      config = ex.comConf();
    } else {
      config = _.cloneDeep(ex.comConf);
    }
    setConfig(config);
  }

  function getRaceAlignStyle(): Record<string, string> {
    const flexCenterRaces = ['INPUT', 'ACTION', 'TILE', 'PLAY'];
    return flexCenterRaces.includes(comInfo.value.race as string)
      ? { display: 'flex', alignItems: 'center', justifyContent: 'center' }
      : {};
  }

  /** main 元素样式：叠加画布尺寸与居中规则，覆盖旧的 maxWidth:500px 限制 */
  function getMainStyle(size: { width: string; height: string }): Record<string, unknown> {
    return {
      ...getRaceAlignStyle(),
      ...(comInfo.value.liveStyle || {}),
      width: size.width,
      maxWidth: 'none',
      minWidth: '0',
      height: size.height,
      margin: 'auto',
      flex: '0 0 auto',
      boxSizing: 'border-box',
    };
  }

  function selectExample(exName: string) {
    router.push({ path: `/${props.comType}/${exName}` });
  }

  return {
    configVar,
    configText,
    comInfo,
    exampleName,
    onComConfChange,
    getLiveEventHandlers,
    getExampleOptions,
    getMainStyle,
    getRaceAlignStyle,
    loadExampleProps,
    selectExample,
  };
}
