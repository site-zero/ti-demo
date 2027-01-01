<script setup lang="ts">
  import { getAppTipsApi, useTipable } from '@site0/tijs';
  import type { TipBoxProps } from '@site0/tijs';
  import { computed, onUnmounted, ref, watch } from 'vue';

  const tipsApi = getAppTipsApi();

  //---------------------------------------------------------
  // 6. HTML 富文本示例内容（绑定表达式书写，避免模板属性转义问题）
  //---------------------------------------------------------
  const htmlTipContent =
    '<div style="line-height:1.6"><b>富文本提示</b><br/><code>contentType: "html"</code> 支持 <i>斜体</i>、颜色与换行。</div>';

  const narrowWrapContent =
    '这是一段较长的提示文本，用来演示 maxWidth 限制后自动折行与多行排版效果。鼠标可以移入提示框内部阅读，移出安全区后才会消失。';

  //---------------------------------------------------------
  // 7. 预注册复杂 Tip（addTip / replaceTip / removeTip + data-tip="::id"）
  //---------------------------------------------------------
  const richTipId = tipsApi.addTip({
    content: '<b>预注册提示 A</b><br/>通过 <code>addTip()</code> 注册，支持完整 TipBoxProps 配置。',
    contentType: 'html',
    type: 'primary',
    dockMode: 'H-right',
    width: '260px',
    padding: 'b',
    radius: 'm',
    tranSpeed: 'fast',
  });

  const statefulTipEnabled = ref(true);
  const statefulTipVersion = ref(1);
  const statefulTipId = ref(tipsApi.addTip(makeStatefulTipConf()));

  function makeStatefulTipConf(): TipBoxProps {
    return {
      content: `可动态替换的提示（第 ${statefulTipVersion.value} 版文案）<br/>点击按钮执行 replaceTip 后，再次 hover 即可看到新内容。`,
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

  onUnmounted(() => {
    tipsApi.removeTip(richTipId, statefulTipId.value);
  });

  //---------------------------------------------------------
  // 8. useTipable 组合式 API：内容响应式更新 + 自动注销
  //---------------------------------------------------------
  const liveTipText = ref('我是通过 useTipable 动态注册的提示，在下方输入框改文字试试！');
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

  const dockModes = [
    { mode: 'V', label: 'V（自动上下）' },
    { mode: 'H', label: 'H（自动左右）' },
    { mode: 'V-top', label: 'V-top' },
    { mode: 'V-bottom', label: 'V-bottom' },
    { mode: 'H-left', label: 'H-left' },
    { mode: 'H-right', label: 'H-right' },
  ];

  const logicTypes = [
    { value: 'tip', label: 'tip（默认深色）' },
    { value: 'primary', label: 'primary' },
    { value: 'info', label: 'info' },
    { value: 'success', label: 'success' },
    { value: 'warn', label: 'warn' },
    { value: 'danger', label: 'danger' },
    { value: 'number', label: 'number' },
  ];

  const delays = [
    { value: 0, label: 'delay=0 立即' },
    { value: 150, label: 'delay=150ms' },
    { value: 800, label: 'delay=800ms' },
    { value: 2000, label: 'delay=2000ms' },
  ];

  const modifiers = [
    { value: 'CTRL', label: '按住 Ctrl' },
    { value: 'ALT', label: '按住 Alt' },
    { value: 'SHIFT', label: '按住 Shift' },
    { value: 'CTRL+SHIFT', label: 'Ctrl + Shift' },
  ];

  const statefulRefId = computed(() => `::${statefulTipId.value}`);
</script>

<template>
  <div class="demo-tips-page">
    <header class="tips-hero">
      <h3>Tips 能力总览</h3>
      <p>
        把鼠标悬停在各个目标上体验（擦除有 300ms 安全区缓冲，鼠标可移入提示框）。支持
        <code>data-tip</code> 声明式属性、<code>addTip</code> 预注册以及 <code>useTipable</code> 组合式三种用法。
      </p>
    </header>

    <div class="tips-section-grid">
      <section class="tip-demo-card" data-section="dock">
        <h4>1. 停靠方向 data-tip-dock-mode</h4>
        <p class="desc">V / H 根据目标在视口象限自动选择上下或左右；也可指定四个精确方向。</p>
        <div class="chip-row">
          <span
            v-for="d in dockModes"
            :key="d.mode"
            class="tip-chip"
            :data-tip="`停靠模式：${d.mode}（提示框演示文本）`"
            :data-tip-dock-mode="d.mode">
            {{ d.label }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="type">
        <h4>2. 配色类型 data-tip-type</h4>
        <p class="desc">对应 LogicType 主题变量（背景 --ti-color-* 与文字色 --ti-color-*-r）。</p>
        <div class="chip-row">
          <span
            v-for="t in logicTypes"
            :key="t.value"
            class="tip-chip outline"
            :data-tip="`type = ${t.value}：这是一条配色提示`"
            :data-tip-type="t.value"
            data-tip-dock-mode="V-top">
            {{ t.label }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="delay">
        <h4>3. 显式延迟 data-tip-delay</h4>
        <p class="desc">未指定 delay 时默认 800ms；显式传入数字（属性里为数字字符串）时以指定值为准。</p>
        <div class="chip-row">
          <span
            v-for="d in delays"
            :key="d.value"
            class="tip-chip"
            :data-tip="`我按 delay=${d.value}ms 弹出`"
            :data-tip-delay="d.value"
            data-tip-type="info">
            {{ d.label }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="modifier">
        <h4>4. 修饰键 data-tip-modifier</h4>
        <p class="desc">只有按住对应按键 hover 才弹出；带 modifier 且未指定 delay 时默认 0ms 立即显示。</p>
        <div class="chip-row">
          <span
            v-for="m in modifiers"
            :key="m.value"
            class="tip-chip outline"
            :data-tip="`修饰键 ${m.value} 已命中！`"
            :data-tip-modifier="m.value"
            data-tip-type="warn">
            {{ m.label }}
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="appearance">
        <h4>5. 尺寸 / 圆角 / 动画外观</h4>
        <p class="desc">fontSize、padding、radius（含 none）、tranSpeed、maxWidth 折行与移入交互。</p>
        <div class="chip-row">
          <span class="tip-chip" data-tip="小字号 + 紧凑内边距" data-tip-font-size="s" data-tip-padding="s" data-tip-type="track">
            fontSize=s / padding=s
          </span>
          <span class="tip-chip" data-tip="大字号 + 宽松内边距" data-tip-font-size="b" data-tip-padding="b" data-tip-type="primary">
            fontSize=b / padding=b
          </span>
          <span class="tip-chip" data-tip="直角提示框（radius: none）" data-tip-radius="none" data-tip-type="text">
            radius = none
          </span>
          <span class="tip-chip" data-tip="fast 快速动画（300ms）" data-tip-tran-speed="fast" data-tip-type="success">
            tranSpeed = fast
          </span>
          <span
            class="tip-chip wide-target"
            :data-tip="narrowWrapContent"
            data-tip-max-width="220px"
            data-tip-type="tip"
            data-tip-dock-mode="H-right">
            maxWidth=220px 折行，鼠标可移入阅读 →
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="html">
        <h4>6. HTML 富文本 contentType</h4>
        <p class="desc">data-tip-content-type="html" 交给 TiTextSnippet 以 HTML 渲染。</p>
        <div class="chip-row">
          <span
            class="tip-chip outline"
            :data-tip="htmlTipContent"
            data-tip-content-type="html"
            data-tip-width="240px"
            data-tip-type="tip">
            hover 查看 HTML 提示
          </span>
        </div>
      </section>

      <section class="tip-demo-card" data-section="registry">
        <h4>7. 预注册 Tip：addTip / replaceTip / removeTip</h4>
        <p class="desc">
          用 <code>data-tip="::id"</code> 引用 <code>addTip</code> 注册的完整配置；支持 replaceTip 热更新与 removeTip 注销。
        </p>
        <div class="chip-row">
          <span class="tip-chip" :data-tip="`::${richTipId}`">hover 引用预注册 Tip A</span>
          <span class="tip-chip" :data-tip="statefulRefId" :class="{ 'is-muted': !statefulTipEnabled }">
            {{ statefulTipEnabled ? 'hover 查看动态 Tip B' : 'Tip B 已注销（hover 不再弹出）' }}
          </span>
        </div>
        <div class="btn-row">
          <button type="button" @click="updateStatefulTip">replaceTip 换文案/配色（当前第 {{ statefulTipVersion }} 版）</button>
          <button type="button" @click="toggleStatefulTip">
            {{ statefulTipEnabled ? 'removeTip 注销 Tip B' : 'addTip 重新注册 Tip B' }}
          </button>
        </div>
      </section>

      <section class="tip-demo-card" data-section="use-tipable">
        <h4>8. 组合式 useTipable</h4>
        <p class="desc">registerTip 更新内容时复用同一 id（replaceTip），组件卸载时自动注销。</p>
        <div class="live-editor">
          <input v-model="liveTipText" type="text" placeholder="输入提示内容" />
          <label><input v-model="liveTipType" type="radio" value="info" /> info</label>
          <label><input v-model="liveTipType" type="radio" value="warn" /> warn</label>
        </div>
        <div class="chip-row">
          <span class="tip-chip" v-bind="liveTipDataConfig">hover 我（实时读取上面的输入内容）</span>
          <button type="button" @click="deposeLiveTip()">deposeTip 注销</button>
          <button type="button" @click="registerLiveTip(liveTipText || '恢复提示', { type: liveTipType, dockMode: 'V-top' })">
            重新注册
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
