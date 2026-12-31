import { TiComRace } from '@site0/tijs';
import type { App } from 'vue';
import { tiPutComponents } from '@site0/tijs';
import { ArenaLiveStage } from './playground/ArenaLiveStage';
import { DemoModalInfo } from './demo-modal/demo-modal-index';
import { DemoPopupInfo } from './demo-popup/demo-popup-index';
import { DemoTipsInfo } from './demo-tips/demo-tips-index';
import { DemoToastInfo } from './demo-toast/demo-toast-index';

export const DEMO_STAGE_COM_TYPE = 'TiDemoLiveStage';

export function install_demo_components() {
  tiPutComponents({
    DemoModal: DemoModalInfo,
    DemoTips: DemoTipsInfo,
    DemoToast: DemoToastInfo,
    DemoPopup: DemoPopupInfo,
    // 内部舞台包装组件：race=INNER 且 asInner，不进侧边栏
    [DEMO_STAGE_COM_TYPE]: {
      name: DEMO_STAGE_COM_TYPE,
      text: 'Demo Live Stage',
      icon: 'fas-cube',
      race: TiComRace.INNER,
      asInner: true,
      com: ArenaLiveStage,
      install: (app: App) => {
        app.component(DEMO_STAGE_COM_TYPE, ArenaLiveStage);
      },
    },
  });
}

export * from './demo-modal/demo-modal-index';
export * from './demo-popup/demo-popup-index';
export * from './demo-tips/demo-tips-index';
export * from './demo-toast/demo-toast-index';
