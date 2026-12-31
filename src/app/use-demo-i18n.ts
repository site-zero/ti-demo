import { initHyperMaker } from '@site0/hyper-maker';
import { I18n, MessageMap, TiStore, installTiCoreI18n } from '@site0/tijs';
import { computed, ref } from 'vue';
import en_us from '../i18n/en-us.json';
import zh_cn from '../i18n/zh-cn.json';

export type DemoLang = 'zh-cn' | 'en-us';
export const DEMO_LANG_OPTIONS: DemoLang[] = ['zh-cn', 'en-us'];

const STORAGE_KEY = 'Ti-DemoApp-Lang';
const SHELL_PACKS: Record<DemoLang, Record<string, string>> = {
  'zh-cn': zh_cn,
  'en-us': en_us,
};

function _readInitial(): DemoLang {
  const saved = TiStore.local.getString(STORAGE_KEY, 'zh-cn');
  return (DEMO_LANG_OPTIONS as string[]).includes(saved) ? (saved as DemoLang) : 'zh-cn';
}

const _lang = ref<DemoLang>(_readInitial());
const _langEpoch = ref(0);
const _langKey = computed(() => I18n.toLangKey(_lang.value));

function _loadDictionaries(lang: DemoLang) {
  const langKey = I18n.toLangKey(lang); // zh_cn / en_us
  // Hyper Maker 内部文案 + 组件注册（幂等）
  initHyperMaker(langKey);
  // TiJS 核心文案 + 全部已注册组件 i18n 文案
  installTiCoreI18n(langKey, true);
  // 壳层文案放最后，确保 demo- 前缀键就位
  I18n.putAll(SHELL_PACKS[lang] as MessageMap);
}

export function initDemoI18n(lang: DemoLang = _lang.value) {
  if (_lang.value !== lang) _lang.value = lang;
  _loadDictionaries(lang);
}

export function useDemoI18n() {
  function setLang(lang: DemoLang) {
    if (!DEMO_LANG_OPTIONS.includes(lang)) return;
    const changed = _lang.value !== lang;
    _lang.value = lang;
    TiStore.local.set(STORAGE_KEY, lang);
    _loadDictionaries(lang);
    if (changed) {
      // TiJS I18n 字典为非响应式全局对象，递增 epoch 触发 Arena 子树重挂载以刷新已计算文案
      _langEpoch.value += 1;
    }
  }

  /** 模板 / computed 内调用：显式读取 lang.value 建立响应式依赖 */
  function t(key: string, fallback?: string): string {
    void _lang.value;
    return I18n.get(key, fallback ?? key);
  }

  return {
    lang: _lang,
    langKey: _langKey,
    langEpoch: _langEpoch,
    setLang,
    t,
  };
}
