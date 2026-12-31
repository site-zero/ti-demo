import { TiStore } from '@site0/tijs';
import { ref, watch } from 'vue';

export type DemoThemeColor = 'light' | 'dark' | 'auto-color-mode';
export const DEMO_THEME_OPTIONS: DemoThemeColor[] = ['light', 'dark', 'auto-color-mode'];

const STORAGE_KEY = 'Ti-DemoApp-Theme-Color';
const THEME_CLASSES = ['light', 'dark', 'auto-color-mode'];

function _readInitial(): DemoThemeColor {
  const saved = TiStore.local.getString(STORAGE_KEY, 'auto-color-mode');
  return (DEMO_THEME_OPTIONS as string[]).includes(saved) ? (saved as DemoThemeColor) : 'auto-color-mode';
}

const _themeColor = ref<DemoThemeColor>(_readInitial());

function _applyDocumentClass(value: DemoThemeColor) {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  for (const cls of THEME_CLASSES) {
    html.classList.toggle(cls, cls === value);
  }
  html.dataset.themeColor = value;
}

watch(
  _themeColor,
  (value) => {
    _applyDocumentClass(value);
    if (value === 'auto-color-mode') {
      TiStore.local.remove(STORAGE_KEY);
    } else {
      TiStore.local.set(STORAGE_KEY, value);
    }
  },
  { immediate: true },
);

export function useDemoTheme() {
  function setThemeColor(color: DemoThemeColor) {
    if (DEMO_THEME_OPTIONS.includes(color)) {
      _themeColor.value = color;
    }
  }
  return {
    themeColor: _themeColor,
    setThemeColor,
  };
}
