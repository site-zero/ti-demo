import { LayoutSchema, Vars } from '@site0/tijs';
import { DEMO_STAGE_COM_TYPE } from '../index';
import { PlaygroundProps } from './playground-types';
import { PlaygroundApi } from './use-playground-api';

/** 本地声明 HmEditCom 所需的最小 props 类型，避免跨仓库相对路径类型耦合 */
interface HmEditComPropsLike {
  comType: string;
  comConf?: Vars;
}

export function buildPlaygroundSchema(props: PlaygroundProps, api: PlaygroundApi): LayoutSchema {
  return {
    tabs: {
      comType: 'TiSwitcher',
      comConf: {
        style: { padding: '.35em', overflowX: 'auto' },
        options: api.getExampleOptions(),
        value: api.exampleName.value,
      },
      events: {
        change: ({ data }) => {
          api.selectExample(data);
        },
      },
    },
    live: {
      comType: DEMO_STAGE_COM_TYPE,
      comConf: {
        targetType: props.comType,
        targetConf: api.configVar.value,
        onEvent: api.handleLiveEvent,
      },
    },
    conf: {
      comType: 'HmEditCom',
      comConf: {
        comType: props.comType,
        comConf: api.configVar.value,
      } as HmEditComPropsLike,
      events: {
        change: ({ data }) => {
          api.onComConfChange(data);
        },
      },
    },
  } as LayoutSchema;
}
