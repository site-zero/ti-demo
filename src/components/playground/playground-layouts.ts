import { LayoutBlock, LayoutGridProps } from '@site0/tijs';
import { PlaygroundLayoutMode, ViewportState, resolveViewportSize } from '../../app/use-demo-workbench';
import { PlaygroundApi } from './use-playground-api';

/** 由当前设备视口计算预览画布（wrapper 与 main）样式 */
export function buildStageStyles(
  api: PlaygroundApi,
  viewport: ViewportState,
): { bodyStyle: Record<string, string>; mainStyle: Record<string, unknown> } {
  const size = resolveViewportSize(viewport);
  const isFullCanvas = size.width === '100%' && size.height === '100%';
  const mainStyle: Record<string, unknown> = {
    ...api.getMainStyle(size),
  };
  if (!isFullCanvas) {
    mainStyle.backgroundColor = 'var(--ti-color-card)';
    mainStyle.border = '1px solid var(--ti-color-border)';
    mainStyle.boxShadow = '0 4px 18px rgba(0, 0, 0, 0.14)';
    mainStyle.borderRadius = '8px';
    mainStyle.padding = '12px';
  }
  return {
    bodyStyle: {
      display: 'flex',
      overflow: 'auto',
      position: 'relative',
      padding: isFullCanvas ? '4px' : '14px',
    },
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
  const stage = buildStageStyles(api, viewport);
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
    className: 'fit-parent as-card with-shadow r-s',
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
