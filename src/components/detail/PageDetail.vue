<script setup lang="ts">
  import { tiGetComponent } from '@site0/tijs';
  import { computed } from 'vue';
  import { useDemoI18n } from '../../app/use-demo-i18n';
  import Playground from '../playground/Playground.vue';

  const props = defineProps({
    comType: { type: String, default: 'TiUnknown' },
    example: { type: String, default: undefined },
  });

  const { t } = useDemoI18n();

  const CurrentCom = computed(() => tiGetComponent(props.comType));
</script>

<template>
  <div class="page-detail cover-parent">
    <div v-if="!CurrentCom" class="detail-empty">{{ t('demo-choose-com') }}</div>
    <Playground v-else :com-type="comType" :example="example" />
  </div>
</template>

<style scoped lang="scss">
  @use '@site0/tijs/sass/_all.scss' as *;

  .page-detail {
    @include flex-align-v-nowrap;
    padding: 0;

    .detail-empty {
      padding: 2em;
      color: var(--ti-color-track);
    }

    > .demo-playground {
      flex: 1 1 auto;
      min-height: 0;
    }
  }
</style>
