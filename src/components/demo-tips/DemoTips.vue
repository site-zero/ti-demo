<script setup lang="ts">
  import { getAppTipsApi, useTipable } from '@site0/tijs';
  import type { TipBoxProps } from '@site0/tijs';
  import { computed, onUnmounted, ref, watch } from 'vue';
  import { useDemoI18n } from '../../app/use-demo-i18n';

  const { t, lang } = useDemoI18n();
  const tipsApi = getAppTipsApi();

  function fmt(key: string, token: string, val: string | number): string {
    return t(key).replace(token, String(val));
  }

  //---------------------------------------------------------
  // 6. HTML 富文本示例内容
  //---------------------------------------------------------
  const htmlTipContent = computed(() => t('demo-tips-html-content'));
  const narrowWrapContent = computed(() => t('demo-tips-app-narrow-tip'));

  //---------------------------------------------------------
  // 7. 预注册复杂 Tip（addTip / replaceTip / removeTip + data-tip="::id"）
  //---------------------------------------------------------
  function makeRichTipAConf(): TipBoxProps {
    return {
      content: t('demo-tips-reg-a-content'),
      contentType: 'html',
      type: 'primary',
      dockMode: 'H-right',
      width: '260px',
      padding: 'b',
      radius: 'm',
      tranSpeed: 'fast',
    };
  }

  const richTipId = tipsApi.addTip(makeRichTipAConf());

  const statefulTipEnabled = ref(true);
  const statefulTipVersion = ref(1);
  const statefulTipId = ref(tipsApi.addTip(makeStatefulTipConf()));

  function makeStatefulTipConf(): TipBoxProps {
    return {
      content: fmt('demo-tips-stateful-content', '{v}', statefulTipVersion.value),
      contentType: 'html',
      type: statefulTipVersion.value % 2 === 1 ? 'success' : 'warn',
      dockMode: 'V-bottom',
      maxWidth: '280px',
      padding: 'm',
      tranSpeed: 'normal',
    };
  }

  function updateStatefulTip() {
    if (!statefulTipEnabled.value) {
      return;
    }
    statefulTipVersion.value += 1;
    tipsApi.replaceTip(statefulTipId.value, makeStatefulTipConf());
  }

  function toggleStatefulTip() {
    if (statefulTipEnabled.value) {
      tipsApi.removeTip(statefulTipId.value);
      statefulTipEnabled.value = false;
    } else {
      statefulTipId.value = tipsApi.addTip(makeStatefulTipConf());
      statefulTipEnabled.value = true;
    }
  }

  watch(lang, () => {
    tipsApi.replaceTip(richTipId, makeRichTipAConf());
    if (statefulTipEnabled.value) {
      tipsApi.replaceTip(statefulTipId.value, makeStatefulTipConf());
    }
  });

  onUnmounted(() => {
    tipsApi.removeTip(richTipId, statefulTipId.value);
  });

  //---------------------------------------------------------
  // 8. useTipable 组合式 API：内容响应式更新 + 自动注销
  //---------------------------------------------------------
  const liveTipText = ref(t('demo-tips-ut-live-default'));
  const liveTipType = ref<'info' | 'warn'>('info');
  const {
    TipDataConfig: liveTipDataConfig,
    registerTip: registerLiveTip,
    deposeTip: deposeLiveTip,
  } = useTipable();

  watch(
    [liveTipText, liveTipType],
    ([text, type]) => {
      registerLiveTip(text, {
        type,
        dockMode: 'V-top',
        maxWidth: '320px',
        padding: 'm',
        tranSpeed: 'fast',
      });
    },
    { immediate: true },
  );

  watch(lang, () => {
    liveTipText.value = t('demo-tips-ut-live-default');
  });

  const dockModes = computed(() => [
    { mode: 'V', label: t('demo-tips-dock-v-label') },
    { mode: 'H', label: t('demo-tips-dock-h-label') },
    { mode: 'V-top', label: 'V-top' },
    { mode: 'V-bottom', label: 'V-bottom' },
    { mode: 'H-left', label: 'H-left' },
    { mode: 'H-right', label: 'H-right' },
  ]);

  const logicTypes = computed(() => [
    { value: 'tip', label: t('demo-tips-type-default-label') },
    { value: 'primary', label: 'primary' },
    { value: 'info', label: 'info' },
    { value: 'success', label: 'success' },
    { value: 'warn', label: 'warn' },
    { value: 'danger', label: 'danger' },
    { value: 'number', label: 'number' },
  ]);

  const delays = [
    { value: 0, label: () => t('demo-tips-delay-0-label') },
    { value: 150, label: () => 'delay=150ms' },
    { value: 800, label: () => 'delay=800ms' },
    { value: 2000, label: () => 'delay=2000ms' },
  ];

  const modifiers = computed(() => [
    { value: 'CTRL', label: t('demo-tips-mod-ctrl-label') },
    { value: 'ALT', label: t('demo-tips-mod-alt-label') },
    { value: 'SHIFT', label: t('demo-tips-mod-shift-label') },
    { value: 'CTRL+SHIFT', label: 'Ctrl + Shift' },
  ]);

  const statefulRefId = computed(() => `::${statefulTipId.value}`);
  const statefulBtnLabel = computed(() => fmt('demo-tips-reg-btn-replace', '{v}', statefulTipVersion.value));
</script>

<template>
  <div class="demo-tips-page">
    <header class="tips-hero">
      <h3>{{ t('demo-tips-hero-title') }}</h3>
      <p>{{ t('demo-tips-hero-desc') }}</p>
    </header>

    <div class="tips-section-grid">
      <section class="tip-demo-card" data-section="dock">
        <h4>{{ t('demo-tips-dock-title') }}</h4>
        <p class="desc">{{ t('demo-tips-dock-desc') }}</p>
        <div class="chip-row">
          <span
            v-for="d in dockModes"
            :key="d.mode"
            class="tip-chip"
            :data-tip="fmt('demo-tips-dock-tip-fmt', '{mode}', d.mode)"
            :data-tip-dock-mode="d.mode">
            {{ d.label }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="type">
        <h4>{{ t('demo-tips-type-title') }}</h4>
        <p class="desc">{{ t('demo-tips-type-desc') }}</p>
        <div class="chip-row">
          <span
            v-for="item in logicTypes"
            :key="item.value"
            class="tip-chip outline"
            :data-tip="fmt('demo-tips-type-tip-fmt', '{type}', item.value)"
            :data-tip-type="item.value"
            data-tip-dock-mode="V-top">
            {{ item.label }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="delay">
        <h4>{{ t('demo-tips-delay-title') }}</h4>
        <p class="desc">{{ t('demo-tips-delay-desc') }}</p>
        <div class="chip-row">
          <span
            v-for="d in delays"
            :key="d.value"
            class="tip-chip"
            :data-tip="fmt('demo-tips-delay-tip-fmt', '{v}', d.value)"
            :data-tip-delay="d.value"
            data-tip-type="info">
            {{ d.label() }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="modifier">
        <h4>{{ t('demo-tips-mod-title') }}</h4>
        <p class="desc">{{ t('demo-tips-mod-desc') }}</p>
        <div class="chip-row">
          <span
            v-for="m in modifiers"
            :key="m.value"
            class="tip-chip outline"
            :data-tip="fmt('demo-tips-mod-tip-fmt', '{mod}', m.value)"
            :data-tip-modifier="m.value"
            data-tip-type="warn">
            {{ m.label }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="appearance">
        <h4>{{ t('demo-tips-appearance-title') }}</h4>
        <p class="desc">{{ t('demo-tips-appearance-desc') }}</p>
        <div class="chip-row">
          <span
            class="tip-chip"
            :data-tip="t('demo-tips-app-small-tip')"
            data-tip-font-size="s"
            data-tip-padding="s"
            data-tip-type="track">
            fontSize=s / padding=s
          </span>
          <span
            class="tip-chip"
            :data-tip="t('demo-tips-app-big-tip')"
            data-tip-font-size="b"
            data-tip-padding="b"
            data-tip-type="primary">
            fontSize=b / padding=b
          </span>
          <span
            class="tip-chip"
            :data-tip="t('demo-tips-app-radius-tip')"
            data-tip-radius="none"
            data-tip-type="text">
            radius = none
          </span>
          <span
            class="tip-chip"
            :data-tip="t('demo-tips-app-fast-tip')"
            data-tip-tran-speed="fast"
            data-tip-type="success">
            tranSpeed = fast
          </span>
          <span
            class="tip-chip wide-target"
            :data-tip="narrowWrapContent"
            data-tip-max-width="220px"
            data-tip-type="tip"
            data-tip-dock-mode="H-right">
            {{ t('demo-tips-app-narrow-label') }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="html">
        <h4>{{ t('demo-tips-html-title') }}</h4>
        <p class="desc">{{ t('demo-tips-html-desc') }}</p>
        <div class="chip-row">
          <span
            class="tip-chip outline"
            :data-tip="htmlTipContent"
            data-tip-content-type="html"
            data-tip-width="240px"
            data-tip-type="tip">
            {{ t('demo-tips-html-label') }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="registry">
        <h4>{{ t('demo-tips-registry-title') }}</h4>
        <p class="desc">{{ t('demo-tips-registry-desc') }}</p>
        <div class="chip-row">
          <span class="tip-chip" :data-tip="`::${richTipId}`">{{ t('demo-tips-reg-a-label') }}</span>
          <span class="tip-chip" :data-tip="statefulRefId" :class="{ 'is-muted': !statefulTipEnabled }">
            {{ statefulTipEnabled ? t('demo-tips-reg-b-on-label') : t('demo-tips-reg-b-off-label') }}
          </span>
        </div>
        <div class="btn-row">
          <button type="button" @click="updateStatefulTip">{{ statefulBtnLabel }}</button>
          <button type="button" @click="toggleStatefulTip">
            {{ statefulTipEnabled ? t('demo-tips-reg-btn-remove') : t('demo-tips-reg-btn-add') }}
          </button>
        </div>
      </section>

      <section class="tip-demo-card" data-section="use-tipable">
        <h4>{{ t('demo-tips-ut-title') }}</h4>
        <p class="desc">{{ t('demo-tips-ut-desc') }}</p>
        <div class="live-editor">
          <input v-model="liveTipText" type="text" :placeholder="t('demo-tips-ut-placeholder')" />
          <label><input v-model="liveTipType" type="radio" value="info" /> info</label>
          <label><input v-model="liveTipType" type="radio" value="warn" /> warn</label>
        </div>
        <div class="chip-row">
          <span class="tip-chip" v-bind="liveTipDataConfig">{{ t('demo-tips-ut-chip-label') }}</span>
          <button type="button" @click="deposeLiveTip()">{{ t('demo-tips-ut-btn-depose') }}</button>
          <button
            type="button"
            @click="registerLiveTip(liveTipText || t('demo-tips-ut-fallback-text'), { type: liveTipType, dockMode: 'V-top' })">
            {{ t('demo-tips-ut-btn-register') }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
  @use '@site0/tijs/sass/_all.scss' as *;

  .demo-tips-page {
    width: 100%;
    height: 100%;
    max-height: 100%;
    overflow-y: auto;
    box-sizing: border-box;
    padding: 4px 8px 28px;
    text-align: left;
    color: var(--ti-color-body-f);

    .tips-hero {
      margin-bottom: 14px;

      h3 {
        margin: 0 0 6px;
      }

      p {
        margin: 0;
        font-size: 13px;
        opacity: 0.8;
        line-height: 1.6;
      }
    }

    .tips-section-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 12px;
    }

    .tip-demo-card {
      padding: 12px 14px;
      border: 1px solid var(--ti-color-mask-weak, rgba(0, 0, 0, 0.12));
      border-radius: 8px;
      background: var(--ti-color-card);

      h4 {
        margin: 0 0 6px;
        font-size: 14px;
      }

      .desc {
        margin: 0 0 10px;
        font-size: 12px;
        line-height: 1.5;
        opacity: 0.75;
      }
    }

    .chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    .tip-chip {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 6px;
      background: var(--ti-color-primary-r, rgba(64, 128, 255, 0.12));
      color: var(--ti-color-body-f);
      border: 1px solid transparent;
      font-size: 13px;
      cursor: help;
      user-select: none;

      &.outline {
        background: var(--ti-color-body);
        border-color: var(--ti-color-mask-thin, rgba(0, 0, 0, 0.2));
      }

      &.wide-target {
        max-width: 100%;
      }

      &.is-muted {
        opacity: 0.55;
        cursor: not-allowed;
      }
    }

    .btn-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 10px;
    }

    button {
      padding: 5px 10px;
      font-size: 12px;
      border-radius: 4px;
      border: 1px solid var(--ti-color-mask-thin, rgba(0, 0, 0, 0.2));
      background: var(--ti-color-body);
      color: var(--ti-color-body-f);
      cursor: pointer;

      &:hover {
        border-color: var(--ti-color-primary);
      }
    }

    .live-editor {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 10px;
      font-size: 12px;

      input[type='text'] {
        flex: 1 1 160px;
        min-width: 0;
        padding: 5px 8px;
        border: 1px solid var(--ti-color-mask-thin, rgba(0, 0, 0, 0.2));
        border-radius: 4px;
      }

      label {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }
    }
  }
</style>
