import { LayoutGridProps } from '@site0/tijs';

export function useDemoAppLayout(): LayoutGridProps {
  return {
    className: 'fit-parent as-card',
    blockOverflowMode: 'cover',
    keepSizes: {
      keepMode: 'local',
      keepAt: 'Ti-Demo-MainFrame',
    },
    gridStyle: {
      backgroundColor: 'var(--ti-color-body)',
    },
    layout: {
      gridTemplateColumns: '236px minmax(0, 1fr)',
      gridTemplateRows: '64px minmax(0, 1fr) 32px',
      gap: '1px',
    },
    blocks: [
      {
        name: 'sky',
        overflowMode: 'cover',
        grid: { gridColumnStart: 1, gridColumnEnd: 3 },
      },
      {
        name: 'chute',
        overflowMode: 'cover',
        grid: { gridRowStart: 2, gridRowEnd: 4 },
        bar: { mode: 'column', position: 'next', adjustIndex: 0 },
      },
      {
        name: 'arena',
        overflowMode: 'cover',
      },
      {
        name: 'foot',
        overflowMode: 'cover',
        grid: { gridColumnStart: 2, gridColumnEnd: 3 },
      },
    ],
  };
}
