<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useDemoI18n } from '../../app/use-demo-i18n';
  import { formatPayloadDetail } from '../../stores/event-format';
  import { DemoEventEntry } from '../../stores/event-log';

  const props = defineProps<{
    entry: DemoEventEntry | null;
  }>();
  const emit = defineEmits<{
    close: [];
  }>();

  const { t } = useDemoI18n();
  const detailText = computed(() => (props.entry ? formatPayloadDetail(props.entry.payload) : ''));
  const copied = ref(false);

  async function copyPayload() {
    const text = detailText.value;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    }
    if (ok) {
      copied.value = true;
      setTimeout(() => (copied.value = false), 1500);
    }
  }

  watch(
    () => props.entry,
    () => {
      copied.value = false;
    },
  );
</script>

<template>
  <Teleport to="body">
    <div v-if="entry" class="ev-modal-mask" data-testid="event-payload-modal" @click.self="emit('close')">
      <div class="ev-modal-card" role="dialog" aria-modal="true">
        <header>
          <span class="ev-title">{{ t('demo-foot-payload-title') }}</span>
          <span class="ev-meta">{{ entry.time }} · {{ entry.comType }} · {{ entry.eventName }}</span>
          <button type="button" class="close-x" aria-label="close" data-testid="event-modal-close" @click="emit('close')">
            <i class="fas fa-xmark"></i>
          </button>
        </header>
        <div class="ev-pre-wrap">
          <pre data-testid="event-payload-body">{{ detailText }}</pre>
        </div>
        <footer>
          <button type="button" class="btn-copy" data-testid="event-copy-btn" @click="copyPayload">
            {{ copied ? t('demo-foot-copied') : t('demo-foot-copy') }}
          </button>
          <button type="button" class="btn-close" @click="emit('close')">{{ t('demo-foot-close') }}</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style lang="scss">
  .ev-modal-mask {
    position: fixed;
    inset: 0;
    z-index: 3000;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--ti-color-mask-thin, rgba(0, 0, 0, 0.35));
  }

  .ev-modal-card {
    width: min(820px, calc(100vw - 40px));
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    border-radius: 12px;
    background: var(--ti-color-card);
    color: var(--ti-color-body-f);
    border: 1px solid var(--ti-color-border);
    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.28);
    overflow: hidden;

    header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 16px;
      background: var(--ti-color-bar);
      border-bottom: 1px solid var(--ti-color-border-thin);

      .ev-title {
        font-weight: 700;
        font-size: 14px;
      }
      .ev-meta {
        flex: 1 1 auto;
        font-size: 12px;
        color: var(--ti-color-track);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .close-x {
        border: 0;
        background: transparent;
        color: inherit;
        font-size: 16px;
        cursor: pointer;
        padding: 4px 6px;
      }
    }

    .ev-pre-wrap {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      padding: 12px 16px;

      pre {
        margin: 0;
        font-family: Consolas, Menlo, monospace;
        font-size: 12px;
        line-height: 1.55;
        white-space: pre-wrap;
        word-break: break-all;
      }
    }

    footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding: 10px 16px;
      border-top: 1px solid var(--ti-color-border-thin);

      button {
        padding: 6px 14px;
        font-size: 12px;
        border-radius: 6px;
        cursor: pointer;
        border: 1px solid var(--ti-color-border);
      }
      .btn-copy {
        background: var(--ti-color-primary);
        color: var(--ti-color-primary-r);
        border-color: var(--ti-color-primary);
      }
      .btn-close {
        background: transparent;
        color: inherit;
      }
    }
  }
</style>
