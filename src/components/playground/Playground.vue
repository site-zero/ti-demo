<script lang="ts" setup>
  import { TiLayoutGrid } from '@site0/tijs';
  import { computed, watch } from 'vue';
  import { useDemoWorkbench } from '../../app/use-demo-workbench';
  import { PlaygroundProps } from './playground-types';
  import { buildPlaygroundLayout } from './playground-layouts';
  import { buildPlaygroundSchema } from './playground-schema';
  import { usePlaygroundApi } from './use-playground-api';

  const props = defineProps<PlaygroundProps>();
  const workbench = useDemoWorkbench();
  const api = usePlaygroundApi(props);

  const GUISchema = computed(() => buildPlaygroundSchema(props, api));
  const GUILayout = computed(() =>
    buildPlaygroundLayout(api, workbench.layoutMode.value, workbench.viewport.value, workbench.background.value),
  );

  watch(
    () => [props.comType, props.example],
    () => {
      api.loadExampleProps();
    },
    { immediate: true },
  );
</script>

<template>
  <TiLayoutGrid v-bind="GUILayout" :schema="GUISchema" />
</template>

<style lang="scss">
  @use '@site0/tijs/sass/_all.scss' as *;

  .demo-playground {
    /* 打通 min-height:0 约束链，避免长内容把控件块和 grid 行撑出 arena */
    .grid-item,
    .grid-item-con,
    .ti-block {
      min-height: 0;
      min-width: 0;
    }

    /* 透明背景时给预览舞台铺 Photoshop 风格的灰白棋盘格（不被外层内联底色或内层白底遮挡） */
    .ti-block > .demo-arena-stage-body.block-main-body-wrapper.as-transparent {
      @include bg-chessboard($sz: 16px, $color: #d2d6dc, $bg: #ffffff);
    }

    /*
     * 预览画布：wrapper 承担滚动，main 用 margin:auto 居中。
     * 内容小于可用区时居中；大于可用区时 auto margin 归零，可完整滚到左上/右下边缘。
     */
    .ti-block > .demo-arena-stage-body.block-main-body-wrapper {
      overflow: auto;
      display: flex;

      > main.demo-arena-stage-main {
        position: relative;
        inset: auto;
        margin: auto;
        flex: 0 0 auto;
        overflow: visible;
      }
    }
  }
</style>
