import { TiStore } from '@site0/tijs';
import { ref, watch } from 'vue';

export type PlaygroundLayoutMode = 'LR' | 'TB' | 'FU';
export type PlaygroundBackground = 'transparent' | 'filled';
export type ViewportPreset = 'pc' | 'pad' | 'mobile' | 'custom';
export type DimensionUnit = 'px' | '%';

export interface ViewportState {
  preset: ViewportPreset;
  customWidth: number;
  widthUnit: DimensionUnit;
  /** null 表示高度自适应 */
  customHeight: number | null;
  heightUnit: DimensionUnit;
}

export const VIEWPORT_PRESETS: Record<Exclude<ViewportPreset, 'custom'>, { width: string; height: string; icon: string }> = {
  pc: { width: '100%', height: '100%', icon: 'fas-desktop' },
  pad: { width: '768px', height: '100%', icon: 'fas-tablet-screen-button' },
  mobile: { width: '375px', height: '100%', icon: 'fas-mobile-screen' },
};

interface PersistedWorkbench {
  layoutMode?: PlaygroundLayoutMode;
  background?: PlaygroundBackground;
  viewport?: Partial<ViewportState>;
}

const STORAGE_KEY = 'Ti-Demo-Workbench';
const LEGACY_KEY = 'Ti-Demo-Playground-Settings';

const DEFAULT_VIEWPORT: ViewportState = {
  preset: 'pc',
  customWidth: 640,
  widthUnit: 'px',
  customHeight: null,
  heightUnit: 'px',
};

function _loadInitial(): PersistedWorkbench {
  try {
    const raw = TiStore.local.getString(STORAGE_KEY, '');
    if (raw) return JSON.parse(raw) as PersistedWorkbench;
  } catch {
    // 忽略损坏的缓存
  }
  // 兼容旧版 Playground 缓存键
  try {
    const legacy = TiStore.local.getString(LEGACY_KEY, '');
    if (legacy) {
      const parsed = JSON.parse(legacy);
      return { layoutMode: parsed.layout_mode, background: parsed.background };
    }
  } catch {
    // 忽略
  }
  return {};
}

const _init = _loadInitial();

function _validLayoutMode(v: unknown): PlaygroundLayoutMode {
  return v === 'LR' || v === 'TB' || v === 'FU' ? v : 'LR';
}
function _validBg(v: unknown): PlaygroundBackground {
  return v === 'transparent' ? 'transparent' : 'filled';
}
function _clampDim(v: unknown, dft: number, min: number, max: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return dft;
  return Math.min(max, Math.max(min, Math.round(n)));
}
function _initViewport(v?: Partial<ViewportState>): ViewportState {
  const preset: ViewportPreset =
    v?.preset === 'pc' || v?.preset === 'pad' || v?.preset === 'mobile' || v?.preset === 'custom' ? v.preset : 'pc';
  return {
    preset,
    customWidth: _clampDim(v?.customWidth, DEFAULT_VIEWPORT.customWidth, 120, 4096),
    widthUnit: v?.widthUnit === '%' ? '%' : 'px',
    customHeight:
      v?.customHeight === null || v?.customHeight === undefined
        ? null
        : _clampDim(v.customHeight, 480, 80, 4096),
    heightUnit: v?.heightUnit === '%' ? '%' : 'px',
  };
}

const _layoutMode = ref<PlaygroundLayoutMode>(_validLayoutMode(_init.layoutMode));
const _background = ref<PlaygroundBackground>(_validBg(_init.background));
const _viewport = ref<ViewportState>(_initViewport(_init.viewport));

watch(
  [_layoutMode, _background, _viewport],
  () => {
    const data: PersistedWorkbench = {
      layoutMode: _layoutMode.value,
      background: _background.value,
      viewport: _viewport.value,
    };
    TiStore.local.set(STORAGE_KEY, JSON.stringify(data));
  },
  { deep: true },
);

export function resolveViewportSize(vp: ViewportState): { width: string; height: string } {
  if (vp.preset !== 'custom') {
    return { ...VIEWPORT_PRESETS[vp.preset] };
  }
  const wUnit = vp.widthUnit === '%' ? '%' : 'px';
  const h = vp.customHeight;
  return {
    width: `${vp.customWidth}${wUnit}`,
    height: h === null ? '100%' : `${h}${vp.heightUnit === '%' ? '%' : 'px'}`,
  };
}

export function useDemoWorkbench() {
  function setLayoutMode(mode: PlaygroundLayoutMode) {
    _layoutMode.value = _validLayoutMode(mode);
  }
  function setBackground(bg: PlaygroundBackground) {
    _background.value = _validBg(bg);
  }
  function setViewportPreset(preset: Exclude<ViewportPreset, 'custom'>) {
    _viewport.value = { ..._viewport.value, preset };
  }
  function setCustomViewport(patch: Partial<Omit<ViewportState, 'preset'>>) {
    _viewport.value = { ..._viewport.value, ...patch, preset: 'custom' };
  }

  return {
    layoutMode: _layoutMode,
    background: _background,
    viewport: _viewport,
    setLayoutMode,
    setBackground,
    setViewportPreset,
    setCustomViewport,
  };
}
