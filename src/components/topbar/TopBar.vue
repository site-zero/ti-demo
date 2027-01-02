<script setup lang="ts">
  import { I18n, TiButton, TiDropTag, TiIcon, TiInputNum, TiSwitcher, tiGetComponent } from '@site0/tijs';
  import { COM_GROUP_OF_COM_TYPE } from '@site0/tijs/meta';
  import { computed, ref } from 'vue';
  import { RouterLink, useRoute } from 'vue-router';
  import { useDemoI18n } from '../../app/use-demo-i18n';
  import { DemoThemeColor, useDemoTheme } from '../../app/use-demo-theme';
  import { DimensionUnit, ViewportPreset, useDemoWorkbench } from '../../app/use-demo-workbench';
  import { DD_LANG } from '../../support/dd-lang';
  import { DEMO_GROUP } from '../nav/nav-filter';
  import { collectComponentEventNames } from '../playground/event-names';

  const props = defineProps<{
    comSelected: boolean;
  }>();

  const { t, lang, setLang } = useDemoI18n();
  const { themeColor, setThemeColor } = useDemoTheme();
  const workbench = useDemoWorkbench();
  const route = useRoute();

  // 顶栏展示的当前控件标题与分组徽章
  const currentComType = computed(() => {
    const p = route.params.comType;
    return typeof p === 'string' && p ? p : '';
  });
  const CurrentCom = computed(() => (currentComType.value ? tiGetComponent(currentComType.value) : undefined));
  const DisplayTitle = computed(() => {
    void lang.value;
    const com = CurrentCom.value as unknown as { text?: string; name?: string } | undefined;
    if (!com) return currentComType.value;
    return com.text ? I18n.text(com.text) : com.name || currentComType.value;
  });
  const ComGroup = computed(() =>
    currentComType.value ? COM_GROUP_OF_COM_TYPE[currentComType.value] || DEMO_GROUP : '',
  );
  const ComEvents = computed(() => (CurrentCom.value ? collectComponentEventNames(CurrentCom.value) : []));
  const ComTags = computed(() => (CurrentCom.value?.tags || []).filter(Boolean));

  // 统一使用 TiSwitcher（选项 icon 用 TiIcon 认识的 fas-* 格式）
  const layoutOptions = [
    { value: 'LR', icon: 'fas-table-columns', className: 'sw-layout-LR', tip: 'LR · 左右分栏' },
    { value: 'TB', icon: 'fas-grip-lines', className: 'sw-layout-TB', tip: 'TB · 上下分栏' },
    { value: 'FU', icon: 'fas-expand', className: 'sw-layout-FU', tip: 'FU · 全屏预览' },
  ];

  const bgOptions = [
    { value: 'filled', icon: 'fas-fill', className: 'sw-bg-filled' },
    { value: 'transparent', icon: 'fas-chess-board', className: 'sw-bg-transparent' },
  ];

  const vpOptions = [
    { value: 'pc', icon: 'fas-desktop', className: 'sw-vp-pc', tip: 'PC' },
    { value: 'pad', icon: 'fas-tablet-screen-button', className: 'sw-vp-pad', tip: 'Pad' },
    { value: 'mobile', icon: 'fas-mobile-screen', className: 'sw-vp-mobile', tip: '手机' },
  ];

  const themeOptions = [
    { value: 'light', icon: 'fas-sun', className: 'sw-theme-light', tip: 'light' },
    { value: 'dark', icon: 'fas-moon', className: 'sw-theme-dark', tip: 'dark' },
    { value: 'auto-color-mode', icon: 'fas-cloud-sun', className: 'sw-theme-auto', tip: 'auto-color-mode' },
  ];

  // 语言切换直接复用 TiDropTag 的 Languages 示例数据结构（国旗图标 + 文案）
  const langOptions = DD_LANG.filter((d) => d.value === 'zh-cn' || d.value === 'en-us');

  function onLangChange(val: unknown) {
    if (val === 'zh-cn' || val === 'en-us') setLang(val);
  }

  function onThemeSwitch(val: unknown) {
    setThemeColor(val as DemoThemeColor);
  }

  // ---------------- 自定义宽高弹层 ----------------
  const customOpen = ref(false);
  const triggerWrap = ref<HTMLElement | null>(null);
  const popStyle = ref<Record<string, string>>({});

  const draftWidth = ref(640);
  const draftWidthUnit = ref<DimensionUnit>('px');
  const draftHeight = ref<number | null>(null);
  const draftHeightUnit = ref<DimensionUnit>('px');

  const unitOptions = [
    { value: 'px', text: 'px', className: 'sw-unit-px' },
    { value: '%', text: '%', className: 'sw-unit-pct' },
  ];

  function openCustomPopover() {
    if (!props.comSelected) return;
    const vp = workbench.viewport.value;
    draftWidth.value = vp.customWidth;
    draftWidthUnit.value = vp.widthUnit;
    draftHeight.value = vp.customHeight;
    draftHeightUnit.value = vp.heightUnit;
    if (triggerWrap.value) {
      const rect = triggerWrap.value.getBoundingClientRect();
      popStyle.value = {
        position: 'fixed',
        top: `${rect.bottom + 8}px`,
        right: `${Math.max(8, window.innerWidth - rect.right)}px`,
        zIndex: '2000',
      };
    }
    customOpen.value = true;
  }

  function applyCustomViewport() {
    const wNum = Number(draftWidth.value);
    const w = Math.min(4096, Math.max(120, Number.isFinite(wNum) ? wNum : 640));
    const hNum = draftHeight.value === null || draftHeight.value === ('' as unknown) ? NaN : Number(draftHeight.value);
    const h = Number.isFinite(hNum) && draftHeight.value !== null ? Math.min(4096, Math.max(80, hNum)) : null;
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
</script>

<template>
  <header class="demo-topbar" data-testid="demo-topbar">
    <RouterLink to="/" class="brand" title="TiJS Home">
      <span class="brand-title">TiJS</span>
      <span class="brand-sub">{{ t('demo-shell-tagline') }}</span>
    </RouterLink>

    <div v-if="CurrentCom" class="com-info">
      <div class="com-heading" data-testid="topbar-com-heading">
        <TiIcon v-if="CurrentCom.icon" :value="CurrentCom.icon" class="s32" />
        <span class="com-title">{{ currentComType }}</span>
        <span class="com-label">{{ DisplayTitle }}</span>
        <em v-if="ComGroup" class="group-badge">{{ ComGroup }}</em>
        <em v-for="tg in ComTags" :key="tg" class="tag-badge" :class="`tag-${tg}`">{{ tg }}</em>
      </div>
      <div v-if="ComEvents.length > 0" class="com-events" data-testid="topbar-com-events">
        <span v-for="enm in ComEvents" :key="enm" class="event-pill">
          <i class="fa-solid fa-bolt"></i>
          <span>{{ enm }}</span>
        </span>
      </div>
    </div>

    <div class="topbar-cells">
      <!-- 栏目模式 -->
      <div class="tool-cell" data-testid="cell-layout" :title="t('demo-top-layout')">
        <span class="cell-label">{{ t('demo-top-layout') }}</span>
        <TiSwitcher
          :value="workbench.layoutMode.value"
          :options="layoutOptions"
          defaultItemType="info"
          itemSize="s"
          itemGap="t"
          itemRadius="s"
          :readonly="!comSelected"
          @change="(v) => workbench.setLayoutMode(v === 'TB' || v === 'FU' ? v : 'LR')" />
      </div>

      <!-- 背景模式 -->
      <div class="tool-cell" data-testid="cell-bg" :title="t('demo-top-bg')">
        <span class="cell-label">{{ t('demo-top-bg') }}</span>
        <TiSwitcher
          :value="workbench.background.value"
          :options="bgOptions"
          defaultItemType="info"
          itemSize="s"
          itemGap="t"
          itemRadius="s"
          :readonly="!comSelected"
          @change="(v) => workbench.setBackground(v === 'transparent' ? 'transparent' : 'filled')" />
      </div>

      <!-- 设备尺寸 -->
      <div class="tool-cell cell-vp" data-testid="cell-viewport" :title="t('demo-top-viewport')">
        <div class="cell-label-row">
          <span class="cell-label">{{ t('demo-top-viewport') }}</span>
          <button
            ref="triggerWrap"
            type="button"
            class="vp-custom-trigger"
            :class="{ 'is-active': workbench.viewport.value.preset === 'custom' }"
            data-testid="vp-custom-btn"
            :disabled="!comSelected"
            :title="t('demo-top-vp-custom')"
            @click="customOpen ? (customOpen = false) : openCustomPopover()">
            <TiIcon :value="'fas-sliders-h'" />
          </button>
        </div>
        <div class="vp-control-row">
          <TiSwitcher
            :value="workbench.viewport.value.preset === 'custom' ? '' : workbench.viewport.value.preset"
            :options="vpOptions"
            defaultItemType="info"
            itemSize="s"
            itemGap="t"
            itemRadius="s"
            :readonly="!comSelected"
            @change="(v) => v && choosePreset(v as 'pc' | 'pad' | 'mobile')" />
        </div>
      </div>

      <!-- 颜色主题 -->
      <div class="tool-cell" data-testid="cell-theme" :title="t('demo-top-theme')">
        <span class="cell-label">{{ t('demo-top-theme') }}</span>
        <TiSwitcher
          :value="themeColor"
          :options="themeOptions"
          defaultItemType="info"
          itemSize="s"
          itemGap="t"
          itemRadius="s"
          @change="onThemeSwitch" />
      </div>

      <!-- 语言（TiDropTag） -->
      <div class="tool-cell" data-testid="cell-lang" :title="t('demo-top-lang')">
        <span class="cell-label">{{ t('demo-top-lang') }}</span>
        <div class="lang-drop-wrap" data-testid="lang-drop">
          <TiDropTag
            :value="lang"
            :options="langOptions"
            tipListMinWidth="130px"
            boxFontSize="s"
            boxPadding="t"
            @change="onLangChange" />
        </div>
      </div>
    </div>

    <!-- 自定义宽高弹层 -->
    <Teleport to="body">
      <div v-if="customOpen" class="vp-pop-backdrop" @click="customOpen = false"></div>
      <div v-if="customOpen" class="vp-custom-pop" :style="popStyle" data-testid="vp-custom-pop">
        <div class="pop-title">{{ t('demo-top-vp-custom') }}</div>
        <div class="pop-row">
          <span class="pop-label">{{ t('demo-top-vp-width') }}</span>
          <div class="pop-num" data-testid="vp-width-input">
            <TiInputNum
              :value="draftWidth"
              boxFontSize="s"
              @change="(v) => (draftWidth = Number(v) || 0)" />
          </div>
          <TiSwitcher
            :value="draftWidthUnit"
            :options="unitOptions"
            defaultItemType="info"
            itemSize="s"
            itemGap="none"
            itemRadius="s"
            @change="(v) => (draftWidthUnit = v === '%' ? '%' : 'px')" />
        </div>
        <div class="pop-row">
          <span class="pop-label">{{ t('demo-top-vp-height') }}</span>
          <div class="pop-num" data-testid="vp-height-input">
            <TiInputNum
              :value="draftHeight ?? undefined"
              boxFontSize="s"
              placeholder="auto"
              @change="(v) => (draftHeight = v === null || v === undefined || v === '' ? null : Number(v))" />
          </div>
          <TiSwitcher
            :value="draftHeightUnit"
            :options="unitOptions"
            defaultItemType="info"
            itemSize="s"
            itemGap="none"
            itemRadius="s"
            @change="(v) => (draftHeightUnit = v === '%' ? '%' : 'px')" />
        </div>
        <div class="pop-hint">{{ t('demo-top-vp-height-auto') }}</div>
        <div class="pop-actions">
          <div data-testid="vp-cancel">
            <TiButton :text="t('demo-foot-close')" color="track" boxFontSize="s" boxPadding="t" @click="customOpen = false" />
          </div>
          <div data-testid="vp-apply">
            <TiButton :text="t('demo-top-vp-apply')" color="primary" boxFontSize="s" boxPadding="t" @click="applyCustomViewport" />
          </div>
        </div>
      </div>
    </Teleport>
  </header>
</template>

<style lang="scss">
  .demo-topbar {
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    width: 100%;
    height: 100%;
    /* 作为 sky 的 grid 子项允许被压缩到容器宽：窄屏时右侧工具格贴右，
       不再因顶栏最小内容宽把 sky 轨道撑宽而被块容器裁掉语言格 */
    min-width: 0;
    padding: 0;
    box-sizing: border-box;
    background-color: transparent;
    color: var(--ti-color-info);
    border-bottom: 1px solid var(--ti-color-info-r);

    .brand {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      padding: 0 18px 0 14px;
      color: var(--ti-color-info);
      text-decoration: none;
      flex: 0 0 auto;

      .brand-title {
        color: var(--ti-color-info);
        font-size: 24px;
        line-height: 1.15;
        font-weight: 800;
        letter-spacing: 0.4px;
      }
      .brand-sub {
        font-size: 10px;
        opacity: 0.78;
        white-space: nowrap;
        margin-top: 2px;
      }
    }

    .com-info {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 4px;
      padding: 0 14px 0 12px;
      border-left: 1px solid var(--ti-color-info-r);
      overflow: hidden;
    }

    .com-heading {
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      overflow: hidden;

      .ti-icon {
        color: var(--ti-color-info);
        width: 40px;
        min-width: 40px;
        height: 32px;
        font-size: 28px;
        flex: 0 0 40px;
        overflow: visible;

        > .part-main {
          width: 100%;
          overflow: visible;
        }
      }
      .com-title {
        font-size: 17px;
        font-weight: 700;
        color: var(--ti-color-info);
        white-space: nowrap;
      }
      .com-label {
        font-size: 13px;
        color: var(--ti-color-info);
        opacity: 0.78;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .group-badge,
      .tag-badge {
        flex: 0 0 auto;
        font-style: normal;
        font-size: 10px;
        line-height: 1.5;
        font-weight: 500;
        padding: 0 8px;
        border-radius: 10px;
        background: var(--ti-color-info-r);
        color: var(--ti-color-info);
      }
      .tag-badge {
        &.tag-ing {
          background: var(--ti-color-warn-r);
          color: var(--ti-color-warn);
        }
        &.tag-scaffold {
          background: var(--ti-color-track);
          color: var(--ti-color-track-r);
        }
      }
    }

    .com-events {
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 4px;
      overflow-x: auto;
      overflow-y: hidden;
      scrollbar-width: thin;
      white-space: nowrap;

      .event-pill {
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
        font-size: 10px;
        color: var(--ti-color-success-r);
        background-color: var(--ti-color-success);
        padding: 0 6px;
        line-height: 17px;
        border-radius: 9px;

        > i {
          font-size: 9px;
          margin-right: 3px;
        }
      }
    }

    .topbar-cells {
      margin-left: auto;
      display: flex;
      align-items: stretch;
      justify-content: flex-end;
      flex-wrap: nowrap;
      min-width: 0;
      /* 工具格盖住中间 com-info 时要有不透明底色，避免透出下层文字 */
      background-color: var(--ti-color-card);
    }

    .tool-cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 4px 14px;
      border-left: 1px solid var(--ti-color-info-r);
      flex: 0 0 auto;
      background-color: var(--ti-color-card);

      .cell-label-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        line-height: 1;
      }

      .cell-label {
        font-size: 9px;
        line-height: 1.2;
        color: var(--ti-color-info);
        opacity: 0.82;
        white-space: nowrap;
      }

      .lang-drop-wrap,
      .lang-drop-wrap .ti-drop-tag {
        color: var(--ti-color-info);
      }

      .vp-control-row {
        display: flex;
        align-items: center;
      }

      .vp-custom-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 1px;
        border: 0;
        background: transparent;
        font-size: 11px;
        line-height: 1;
        color: var(--ti-color-info);
        cursor: pointer;
        border-radius: 3px;

        &:hover:not(:disabled) {
          background: var(--ti-color-highlight);
        }
        &.is-active {
          color: var(--ti-color-info);
        }
        &:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
      }
    }

    /* 压缩顶栏里的 switcher 边框/内边距，让它在 64px 分栏里紧凑协调 */
    .ti-switcher .sw-item {
      min-height: 24px;
    }

    @media (max-width: 1440px) {
      .tool-cell {
        padding: 4px 8px;
      }
      .brand {
        padding: 0 10px;
      }
      .brand-sub {
        display: none;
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
    width: 320px;
    padding: 14px 16px;
    border-radius: 10px;
    background: var(--ti-color-card);
    color: var(--ti-color-body-f);
    border: 1px solid var(--ti-color-border);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);

    .pop-title {
      font-weight: 700;
      font-size: 14px;
      margin-bottom: 12px;
    }
    .pop-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 10px;
    }
    .pop-label {
      width: 38px;
      flex: 0 0 auto;
      font-size: 12px;
    }
    .pop-num {
      flex: 1 1 auto;
      min-width: 0;
      .ti-input-box {
        width: 100%;
      }
    }
    .pop-hint {
      font-size: 11px;
      color: var(--ti-color-track);
      margin-bottom: 12px;
    }
    .pop-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
  }
</style>
