<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import { useDemoI18n } from '../../app/use-demo-i18n';
  import { DemoEventEntry, useEventLog } from '../../stores/event-log';
  import { formatPayloadDetail, summarizePayload } from '../../stores/event-format';
  import EventPayloadModal from './EventPayloadModal.vue';

  const { t } = useDemoI18n();
  const { entries, latest, count, clear } = useEventLog();
  const historyOpen = ref(false);
  const activeEntry = ref<DemoEventEntry | null>(null);

  const latestSummary = computed(() => (latest.value ? summarizePayload(latest.value.payload, 140).text : ''));

  function openEntry(entry?: DemoEventEntry) {
    if (!entry) return;
    activeEntry.value = entry;
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key !== 'Escape') return;
    if (activeEntry.value) activeEntry.value = null;
    else if (historyOpen.value) historyOpen.value = false;
  }

  onMounted(() => window.addEventListener('keydown', onKeydown));
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div class="demo-event-footer" data-testid="event-footer">
    <div
      class="latest-line"
      :class="{ clickable: !!latest }"
      :title="latest ? formatPayloadDetail(latest.payload) : ''"
      data-testid="event-latest"
      @click="openEntry(latest)">
      <template v-if="latest">
        <span class="ev-time">{{ latest.time }}</span>
        <span class="ev-com">{{ latest.comType }}</span>
        <span class="ev-dot">·</span>
        <span class="ev-name">{{ latest.eventName }}</span>
        <span class="ev-payload">{{ latestSummary }}</span>
      </template>
      <template v-else>
        <span class="ev-empty">{{ t('demo-foot-empty') }}</span>
      </template>
    </div>

    <div class="foot-actions">
      <button
        type="button"
        class="history-btn"
        :class="{ active: historyOpen }"
        data-testid="event-history-btn"
        @click="historyOpen = !historyOpen">
        <i class="fas fa-clock-rotate-left"></i>
        {{ t('demo-foot-history') }} ({{ count }})
      </button>
    </div>

    <Teleport to="body">
      <div v-if="historyOpen" class="ev-drawer-backdrop" @click="historyOpen = false"></div>
      <section v-if="historyOpen" class="ev-history-drawer" data-testid="event-history-drawer">
        <header>
          <strong>{{ t('demo-foot-history') }} ({{ count }})</strong>
          <div class="drawer-head-actions">
            <button
              v-if="count > 0"
              type="button"
              class="drawer-btn"
              data-testid="event-clear-btn"
              @click="clear()">
              {{ t('demo-foot-clear') }}
            </button>
            <button type="button" class="drawer-btn" @click="historyOpen = false">
              {{ t('demo-foot-close') }}
            </button>
          </div>
        </header>
        <div v-if="count === 0" class="drawer-empty">{{ t('demo-foot-empty') }}</div>
        <ul v-else>
          <li
            v-for="item in entries"
            :key="item.id"
            data-testid="event-history-item"
            @click="openEntry(item)">
            <span class="ev-time">{{ item.time }}</span>
            <span class="ev-com">{{ item.comType }}</span>
            <span class="ev-dot">·</span>
            <span class="ev-name">{{ item.eventName }}</span>
            <span class="ev-payload">{{ summarizePayload(item.payload, 80).text }}</span>
          </li>
        </ul>
      </section>
    </Teleport>

    <EventPayloadModal :entry="activeEntry" @close="activeEntry = null" />
  </div>
</template>

<style lang="scss">
  .demo-event-footer {
    display: flex;
    align-items: center;
    width: 100%;
    height: 100%;
    position: relative;
    font-size: 10px;
    font-family: var(--ti-font-fixed, Consolas, Menlo, monospace);
    background: var(--ti-color-body);
    color: var(--ti-color-body-f);
    border-top: 1px solid var(--ti-color-border-thin);

    .latest-line {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 0 10px;
      overflow: hidden;
      white-space: nowrap;

      &.clickable {
        cursor: pointer;
        &:hover {
          background: var(--ti-color-highlight);
        }
      }
    }

    .ev-time {
      color: var(--ti-color-track);
      flex: 0 0 auto;
    }
    .ev-com {
      color: var(--ti-color-primary);
      font-weight: 600;
      flex: 0 0 auto;
    }
    .ev-dot {
      color: var(--ti-color-track);
      flex: 0 0 auto;
    }
    .ev-name {
      color: var(--ti-color-success);
      flex: 0 0 auto;
    }
    .ev-payload {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      opacity: 0.88;
    }
    .ev-empty {
      color: var(--ti-color-track);
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .foot-actions {
      flex: 0 0 auto;
      padding: 0 6px;
      border-left: 1px solid var(--ti-color-border-thin);

      .history-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 24px;
        padding: 0 8px;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: inherit;
        font-family: inherit;
        font-size: 10px;
        cursor: pointer;

        &:hover,
        &.active {
          background: var(--ti-color-highlight);
        }
      }
    }
  }

  .ev-drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1490;
    background: transparent;
  }

  .ev-history-drawer {
    position: fixed;
    right: 12px;
    bottom: 34px;
    width: min(860px, calc(100vw - 32px));
    max-height: 52vh;
    display: flex;
    flex-direction: column;
    z-index: 1500;
    background: var(--ti-color-card);
    color: var(--ti-color-body-f);
    border: 1px solid var(--ti-color-border);
    border-radius: 10px;
    box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.18);
    overflow: hidden;
    font-family: var(--ti-font-fixed, Consolas, Menlo, monospace);

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      border-bottom: 1px solid var(--ti-color-border-thin);
      background: var(--ti-color-bar);
      font-size: 12px;
    }
    .drawer-head-actions {
      display: flex;
      gap: 6px;
    }
    .drawer-btn {
      padding: 3px 10px;
      font-size: 12px;
      border-radius: 4px;
      border: 1px solid var(--ti-color-border);
      background: var(--ti-color-body);
      color: inherit;
      cursor: pointer;
    }
    .drawer-empty {
      padding: 20px;
      text-align: center;
      color: var(--ti-color-track);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 4px;
      overflow-y: auto;
    }
    li {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      border-radius: 5px;
      font-size: 11px;
      cursor: pointer;
      white-space: nowrap;

      &:hover {
        background: var(--ti-color-highlight);
      }
    }
  }
</style>
