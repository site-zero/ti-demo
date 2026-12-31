<script setup lang="ts">
  import {
    BUS_KEY,
    TI_APP_TIPS,
    TI_TIP_API_KEY,
    TiLayoutGrid,
    Dom,
    createAppBus,
    watchAppResize,
  } from '@site0/tijs';
  import { computed, onUnmounted, provide } from 'vue';
  import { useRouter } from 'vue-router';
  import EventFooter from '../components/footer/EventFooter.vue';
  import TopBar from '../components/topbar/TopBar.vue';
  import { useDemoAppLayout } from './demo-app-layout';
  import { useDemoI18n } from './use-demo-i18n';
  import { useDemoTheme } from './use-demo-theme';

  // 初始化全局主题与多语言状态
  useDemoTheme();
  const { langEpoch } = useDemoI18n();

  // 全局组件提示（tips）
  const $app_el = Dom.find('#app');
  if ($app_el) {
    provide(TI_TIP_API_KEY, TI_APP_TIPS.api);
    TI_APP_TIPS.watchDocumentForTips($app_el.ownerDocument.body);
  }

  const GUILayout = computed(() => useDemoAppLayout());

  // 保留全局总线（Playground 事件仍会向总线广播，供跨组件订阅场景使用）
  const bus = createAppBus(onUnmounted);
  provide(BUS_KEY, bus);
  watchAppResize(bus);

  const router = useRouter();
</script>

<template>
  <TiLayoutGrid v-bind="GUILayout">
    <template v-slot:default="block">
      <!-- 顶栏 -->
      <TopBar v-if="'sky' === block.item.name" :com-selected="Boolean(router.currentRoute.value.params.comType)" />
      <!-- 侧边栏 -->
      <RouterView v-else-if="'chute' === block.item.name" class="demo-chute" name="chute" />
      <!-- 主区域：langEpoch 变化时整体重挂载，确保非响应式 I18n 文案全部刷新 -->
      <RouterView v-else-if="'arena' === block.item.name" :key="langEpoch" class="demo-arena" name="arena" />
      <!-- 底栏事件中心 -->
      <EventFooter v-else-if="'foot' === block.item.name" />
    </template>
  </TiLayoutGrid>
</template>

<style lang="scss">
  #app > .ti-main-frame {
    .demo-sky {
      font-size: 20px;
    }
  }

  /* 保证各 slot 外层 wrapper 不遮挡弹层，且内容铺满 */
  .demo-arena {
    display: block;
  }
</style>
