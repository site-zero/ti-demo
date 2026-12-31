import { LayoutBlock, LayoutGridProps } from '@site0/tijs';
import { PlaygroundLayoutMode, ViewportState, resolveViewportSize } from '../../app/use-demo-workbench';
import { PlaygroundApi } from './use-playground-api';

/** 由当前设备视口计算预览画布（wrapper 与 main）样式 */
export function buildStageStyles(
  api: PlaygroundApi,
  viewport: ViewportState,
  background: 'transparent' | 'filled' = 'filled',
): { bodyStyle: Record<string, string>; mainStyle: Record<string, unknown> } {
  const isTransparentBg = background === 'transparent';
  const size = resolveViewportSize(viewport);
  const isFullCanvas = size.width === '100%' && size.height === '100%';
  const mainStyle: Record<string, unknown> = {
    ...api.getMainStyle(size),
  };
  const bodyStyle: Record<string, string> = {
    display: 'flex',
    overflow: 'auto',
    position: 'relative',
    padding: isFullCanvas ? '4px' : '24px',
  };
  if (!isFullCanvas) {
    // 透明模式不铺内联灰底/白底（否则会盖住棋盘格），让 wrapper 的棋盘格连续透出来
    if (!isTransparentBg) {
      bodyStyle.backgroundColor = '#e4e8f0';
      mainStyle.backgroundColor = 'var(--ti-color-card)';
    } else {
      mainStyle.backgroundColor = 'transparent';
    }
    // 设备机身外框：手机厚框大圆角、平板略薄框小圆角，自定义走通用设备框
    if (viewport.preset === 'mobile') {
      mainStyle.border = '7px solid #2f343c';
      mainStyle.borderRadius = '26px';
    } else if (viewport.preset === 'pad') {
      mainStyle.border = '5px solid #2f343c';
      mainStyle.borderRadius = '18px';
    } else {
      mainStyle.border = '5px solid #2f343c';
      mainStyle.borderRadius = '16px';
    }
    mainStyle.boxShadow = '0 12px 32px rgba(0, 0, 0, 0.18)';
    mainStyle.padding = '12px';
  }
  return {
    bodyStyle,
    mainStyle,
  };
}

function _tabsRow(): LayoutBlock {
  return {
    type: 'grid',
    name: 'tabs-row',
    grid: { gridColumn: '1 / -1' },
    layout: { gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: '1fr' },
    gridStyle: { backgroundColor: 'transparent' },
    blocks: [{ name: 'tabs' }],
  } as LayoutBlock;
}

function _liveBlock(api: PlaygroundApi, mode: PlaygroundLayoutMode, viewport: ViewportState, background: 'transparent' | 'filled'): LayoutBlock {
  const stage = buildStageStyles(api, viewport, background);
  return {
    type: 'block',
    name: 'live',
    mainClass: {
      'demo-arena-stage-main': true,
    },
    bodyClass: {
      'demo-arena-stage-body': true,
      'as-transparent': background === 'transparent',
    },
    bodyStyle: stage.bodyStyle,
    mainStyle: stage.mainStyle,
    bar: {
      mode: mode === 'TB' ? 'row' : 'column',
      position: 'next',
      adjustIndex: mode === 'TB' ? 1 : 0,
    },
  };
}

export function buildPlaygroundLayout(
  api: PlaygroundApi,
  mode: PlaygroundLayoutMode,
  viewport: ViewportState,
  background: 'transparent' | 'filled',
): LayoutGridProps {
  const base: LayoutGridProps = {
    className: 'fit-parent as-card with-shadow r-s demo-playground',
    gridStyle: {
      backgroundColor: 'var(--ti-color-border-thin)',
      padding: 'var(--ti-gap-m)',
      gap: 'var(--ti-gap-m)',
    },
    itemStyle: {
      backgroundColor: 'var(--ti-color-card)',
    },
  };
  const live = _liveBlock(api, mode, viewport, background);

  if (mode === 'TB') {
    return {
      ...base,
      keepSizes: 'local: Demo-Playground-Layout-Sizes-TB',
      layout: { gridTemplateColumns: '1fr', gridTemplateRows: 'auto minmax(0, 50%) minmax(0, 1fr)' },
      blocks: [_tabsRow(), live, { type: 'block', name: 'conf', overflowMode: 'cover' }],
    };
  }

  if (mode === 'FU') {
    return {
      ...base,
      keepSizes: 'local: Demo-Playground-Layout-Sizes-FU',
      layout: { gridTemplateColumns: '1fr', gridTemplateRows: 'auto minmax(0, 1fr)' },
      blocks: [_tabsRow(), live],
      panels: [
        {
          title: 'Config',
          position: 'right',
          width: '50%',
          height: '100%',
          minWidth: '300px',
          maxWidth: '90%',
          name: 'conf',
        },
      ],
    };
  }

  return {
    ...base,
    keepSizes: 'local: Demo-Playground-Layout-Sizes-LR',
    layout: { gridTemplateColumns: 'minmax(0, 50%) minmax(0, 1fr)', gridTemplateRows: 'auto minmax(0, 1fr)' },
    blocks: [_tabsRow(), live, { type: 'block', name: 'conf', overflowMode: 'cover' }],
  };
}
