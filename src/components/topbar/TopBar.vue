<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { RouterLink } from 'vue-router';
  import { useDemoI18n, DEMO_LANG_OPTIONS, DemoLang } from '../../app/use-demo-i18n';
  import { useDemoTheme, DEMO_THEME_OPTIONS, DemoThemeColor } from '../../app/use-demo-theme';
  import {
    useDemoWorkbench,
    DimensionUnit,
    ViewportPreset,
  } from '../../app/use-demo-workbench';

  const props = defineProps<{
    comSelected: boolean;
  }>();

  const { t, lang, setLang } = useDemoI18n();
  const { themeColor, setThemeColor } = useDemoTheme();
  const workbench = useDemoWorkbench();

  const layoutItems = [
    { value: 'LR', icon: 'fas fa-table-columns', tip: 'LR · 左右分栏' },
    { value: 'TB', icon: 'fas fa-grip-lines', tip: 'TB · 上下分栏' },
    { value: 'FU', icon: 'fas fa-expand', tip: 'FU · 全屏预览' },
  ] as const;

  const themeItems: { value: DemoThemeColor; icon: string }[] = [
    { value: 'light', icon: 'fas fa-sun' },
    { value: 'dark', icon: 'fas fa-moon' },
    { value: 'auto-color-mode', icon: 'fas fa-cloud-sun' },
  ];

  const vpItems: { value: Exclude<ViewportPreset, 'custom'>; icon: string; label: string }[] = [
    { value: 'pc', icon: 'fas fa-desktop', label: 'PC' },
    { value: 'pad', icon: 'fas fa-tablet-screen-button', label: 'Pad' },
    { value: 'mobile', icon: 'fas fa-mobile-screen', label: '手机' },
  ];

  function onLangChange(e: Event) {
    const val = (e.target as HTMLSelectElement).value as DemoLang;
    setLang(val);
  }

  // ---------------- 自定义宽高弹层 ----------------
  const customOpen = ref(false);
  const triggerBtn = ref<HTMLElement | null>(null);
  const popStyle = ref<Record<string, string>>({});

  const draftWidth = ref(640);
  const draftWidthUnit = ref<DimensionUnit>('px');
  const draftHeight = ref<string>('');
  const draftHeightUnit = ref<DimensionUnit>('px');

  function openCustomPopover() {
    if (!props.comSelected) return;
    const vp = workbench.viewport.value;
    draftWidth.value = vp.customWidth;
    draftWidthUnit.value = vp.widthUnit;
    draftHeight.value = vp.customHeight === null ? '' : String(vp.customHeight);
    draftHeightUnit.value = vp.heightUnit;
    if (triggerBtn.value) {
      const rect = triggerBtn.value.getBoundingClientRect();
      popStyle.value = {
        position: 'fixed',
        top: `${rect.bottom + 6}px`,
        right: `${Math.max(8, window.innerWidth - rect.right)}px`,
        zIndex: '2000',
      };
    }
    customOpen.value = true;
  }

  function applyCustomViewport() {
    const hRaw = String(draftHeight.value ?? '').trim();
    const w = Math.min(4096, Math.max(120, Number(draftWidth.value) || 640));
    const h = hRaw === '' ? null : Math.min(4096, Math.max(80, Number(hRaw) || 80));
    workbench.setCustomViewport({
      customWidth: w,
      widthUnit: draftWidthUnit.value,
      customHeight: h,
      heightUnit: draftHeightUnit.value,
    });
    customOpen.value = false;
  }

  function choosePreset(p: Exclude<ViewportPreset, 'custom'>) {
    customOpen.value = false;
    workbench.setViewportPreset(p);
  }

  const customTriggerLabel = computed(() => {
    const vp = workbench.viewport.value;
    if (vp.preset === 'custom') return `${vp.customWidth}${vp.widthUnit}`;
    const found = vpItems.find((i) => i.value === vp.preset);
    return found ? found.label : 'PC';
  });
</script>

<template>
  <header class="demo-topbar" data-testid="demo-topbar">
    <RouterLink to="/" class="brand" title="TiJS Home">
      <span class="brand-title">TiJS</span>
      <span class="brand-sub">{{ t('demo-shell-tagline') }}</span>
    </RouterLink>

    <div class="topbar-tools">
      <!-- 栏目模式 -->
      <div class="tool-group" :title="t('demo-top-layout')">
        <span class="group-label">{{ t('demo-top-layout') }}</span>
        <div class="seg seg-success">
          <button
            v-for="it in layoutItems"
            :key="it.value"
            type="button"
            class="seg-btn"
            :class="{ active: workbench.layoutMode.value === it.value }"
            :disabled="!comSelected"
            :title="it.tip"
            :data-testid="`layout-${it.value}`"
            @click="workbench.setLayoutMode(it.value)">
            <i :class="it.icon"></i>
          </button>
        </div>
      </div>

      <!-- 背景模式 -->
      <div class="tool-group" :title="t('demo-top-bg')">
        <span class="group-label">{{ t('demo-top-bg') }}</span>
        <div class="seg">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: workbench.background.value === 'filled' }"
            :disabled="!comSelected"
            :title="t('demo-top-bg-filled')"
            data-testid="bg-filled"
            @click="workbench.setBackground('filled')">
            <i class="fas fa-square"></i>
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: workbench.background.value === 'transparent' }"
            :disabled="!comSelected"
            :title="t('demo-top-bg-transparent')"
            data-testid="bg-transparent"
            @click="workbench.setBackground('transparent')">
            <i class="fas fa-chess-board"></i>
          </button>
        </div>
      </div>

      <!-- 设备尺寸 -->
      <div class="tool-group" :title="t('demo-top-viewport')">
        <span class="group-label">{{ t('demo-top-viewport') }}</span>
        <div class="seg">
          <button
            v-for="vp in vpItems"
            :key="vp.value"
            type="button"
            class="seg-btn vp-btn"
            :class="{ active: workbench.viewport.value.preset === vp.value }"
            :disabled="!comSelected"
            :title="vp.label"
            :data-testid="`vp-${vp.value}`"
            @click="choosePreset(vp.value)">
            <i :class="vp.icon"></i><span>{{ vp.label }}</span>
          </button>
        </div>
        <button
          ref="triggerBtn"
          type="button"
          class="vp-custom-trigger"
          :class="{ active: workbench.viewport.value.preset === 'custom' }"
          :disabled="!comSelected"
          :title="t('demo-top-vp-custom')"
          data-testid="vp-custom-btn"
          @click="customOpen ? (customOpen = false) : openCustomPopover()">
          <i class="fas fa-sliders-h"></i>
          <span>{{ customTriggerLabel }}</span>
        </button>
      </div>

      <!-- 颜色主题 -->
      <div class="tool-group" :title="t('demo-top-theme')">
        <span class="group-label">{{ t('demo-top-theme') }}</span>
        <div class="seg">
          <button
            v-for="th in themeItems"
            :key="th.value"
            type="button"
            class="seg-btn"
            :class="{ active: themeColor === th.value }"
            :title="th.value"
            :data-testid="`theme-${th.value}`"
            @click="setThemeColor(th.value)">
            <i :class="th.icon"></i>
          </button>
        </div>
      </div>

      <!-- 语言 -->
      <div class="tool-group" :title="t('demo-top-lang')">
        <i class="fas fa-globe lang-icon"></i>
        <select
          class="lang-select"
          :value="lang"
          aria-label="Language"
          data-testid="lang-select"
          @change="onLangChange">
          <option v-for="l in DEMO_LANG_OPTIONS" :key="l" :value="l">
            {{ l === 'zh-cn' ? '简体中文' : 'English' }}
          </option>
        </select>
      </div>
    </div>

    <!-- 自定义宽高弹层（Teleport 避免被布局 overflow 裁切） -->
    <Teleport to="body">
      <div v-if="customOpen" class="vp-pop-backdrop" @click="customOpen = false"></div>
      <div
        v-if="customOpen"
        class="vp-custom-pop"
        :style="popStyle"
        data-testid="vp-custom-pop"
        @keydown.enter="applyCustomViewport">
        <div class="pop-title">{{ t('demo-top-vp-custom') }}</div>
        <label class="pop-row">
          <span>{{ t('demo-top-vp-width') }}</span>
          <input v-model.number="draftWidth" type="number" min="120" max="4096" data-testid="vp-width-input" />
          <select v-model="draftWidthUnit" data-testid="vp-width-unit">
            <option value="px">px</option>
            <option value="%">%</option>
          </select>
        </label>
        <label class="pop-row">
          <span>{{ t('demo-top-vp-height') }}</span>
          <input v-model="draftHeight" type="number" min="80" max="4096" placeholder="auto" data-testid="vp-height-input" />
          <select v-model="draftHeightUnit" data-testid="vp-height-unit">
            <option value="px">px</option>
            <option value="%">%</option>
          </select>
        </label>
        <div class="pop-hint">{{ t('demo-top-vp-height-auto') }}</div>
        <div class="pop-actions">
          <button type="button" class="btn-secondary" @click="customOpen = false">{{ t('demo-foot-close') }}</button>
          <button type="button" class="btn-primary" data-testid="vp-apply" @click="applyCustomViewport">
            {{ t('demo-top-vp-apply') }}
          </button>
        </div>
      </div>
    </Teleport>
  </header>
</template>

<style lang="scss">
  .demo-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 100%;
    padding: 0 12px;
    box-sizing: border-box;
    background-color: var(--ti-color-info-r);
    color: var(--ti-color-info);
    border-bottom: 1px solid var(--ti-color-info);
    gap: 12px;

    .brand {
      display: flex;
      align-items: baseline;
      gap: 10px;
      color: inherit;
      text-decoration: none;
      flex: 0 0 auto;
      min-width: 0;

      .brand-title {
        font-size: 20px;
        font-weight: 800;
        letter-spacing: 0.3px;
      }
      .brand-sub {
        font-size: 12px;
        opacity: 0.78;
        white-space: nowrap;
      }
    }

    .topbar-tools {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      flex-wrap: nowrap;
      min-width: 0;
    }

    .tool-group {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex: 0 0 auto;
    }

    .group-label {
      font-size: 12px;
      opacity: 0.85;
      white-space: nowrap;
    }

    .seg {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 2px;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.42);
      border: 1px solid rgba(0, 0, 0, 0.06);
    }

    .seg-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-width: 28px;
      height: 26px;
      padding: 0 7px;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--ti-color-info);
      font-size: 13px;
      cursor: pointer;
      transition: background 0.15s, color 0.15s;

      &:hover:not(:disabled) {
        background: rgba(255, 255, 255, 0.65);
      }
      &.active,
      &.active:hover:not(:disabled) {
        background: var(--ti-color-info);
        color: var(--ti-color-info-r);
        font-weight: 600;
      }
      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    }

    .vp-btn span {
      font-size: 12px;
    }

    .vp-custom-trigger {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 8px;
      font-size: 12px;
      border-radius: 6px;
      border: 1px solid rgba(0, 0, 0, 0.1);
      background: rgba(255, 255, 255, 0.55);
      color: var(--ti-color-info);
      cursor: pointer;

      &.active,
      &.active:hover {
        background: var(--ti-color-info);
        color: var(--ti-color-info-r);
      }
      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
    }

    .lang-icon {
      font-size: 14px;
      opacity: 0.85;
    }

    .lang-select {
      height: 28px;
      padding: 0 6px;
      border-radius: 6px;
      border: 1px solid rgba(0, 0, 0, 0.1);
      background: rgba(255, 255, 255, 0.8);
      color: var(--ti-color-info);
      font-size: 12px;
      cursor: pointer;
      outline: none;
    }

    @media (max-width: 1560px) {
      .group-label,
      .brand-sub {
        display: none;
      }
      .topbar-tools {
        gap: 8px;
      }
    }
  }

  .vp-pop-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1990;
    background: transparent;
  }

  .vp-custom-pop {
    width: 268px;
    padding: 12px 14px;
    border-radius: 10px;
    background: var(--ti-color-card);
    color: var(--ti-color-body-f);
    border: 1px solid var(--ti-color-border);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);

    .pop-title {
      font-weight: 700;
      font-size: 14px;
      margin-bottom: 10px;
    }
    .pop-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 8px;
      font-size: 12px;

      > span {
        width: 36px;
        flex: 0 0 auto;
      }
      input {
        flex: 1 1 auto;
        min-width: 0;
        width: 80px;
        padding: 4px 6px;
        border: 1px solid var(--ti-color-border);
        border-radius: 4px;
        background: var(--ti-color-body);
        color: inherit;
      }
      select {
        padding: 4px;
        border: 1px solid var(--ti-color-border);
        border-radius: 4px;
        background: var(--ti-color-body);
        color: inherit;
      }
    }
    .pop-hint {
      font-size: 11px;
      color: var(--ti-color-track);
      margin-bottom: 10px;
    }
    .pop-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;

      button {
        padding: 4px 12px;
        font-size: 12px;
        border-radius: 5px;
        border: 1px solid var(--ti-color-border);
        cursor: pointer;
      }
      .btn-primary {
        background: var(--ti-color-primary);
        color: var(--ti-color-primary-r);
        border-color: var(--ti-color-primary);
      }
      .btn-secondary {
        background: transparent;
        color: inherit;
      }
    }
  }
</style>
