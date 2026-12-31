<script setup lang="ts">
  import { I18n, TiIcon, tiGetComponent } from '@site0/tijs';
  import { COM_GROUP_OF_COM_TYPE } from '@site0/tijs/meta';
  import { DEMO_GROUP } from '../nav/nav-filter';
  import { collectComponentEventNames } from '../playground/event-names';
  import { computed } from 'vue';
  import { useDemoI18n } from '../../app/use-demo-i18n';
  import Playground from '../playground/Playground.vue';

  const props = defineProps({
    comType: { type: String, default: 'TiUnknown' },
    example: { type: String, default: undefined },
  });

  const { lang, t } = useDemoI18n();

  const CurrentCom = computed(() => tiGetComponent(props.comType));
  const ComEvents = computed(() => (CurrentCom.value ? collectComponentEventNames(CurrentCom.value) : []));

  const DisplayTitle = computed(() => {
    void lang.value;
    const com = CurrentCom.value as unknown as { text?: string; name?: string } | undefined;
    if (!com) return props.comType;
    return com.text ? I18n.text(com.text) : com.name || props.comType;
  });
  const ComGroup = computed(() => COM_GROUP_OF_COM_TYPE[props.comType] || DEMO_GROUP);
</script>

<template>
  <div class="page-detail cover-parent">
    <div v-if="!CurrentCom" class="detail-empty">{{ t('demo-choose-com') }}</div>
    <template v-else>
      <h3>
        <TiIcon :value="CurrentCom.icon" class="s32" />
        <span class="com-title">{{ comType }}</span>
        <span class="com-label">{{ DisplayTitle }}</span>
        <em v-if="ComGroup" class="group-badge">{{ ComGroup }}</em>
      </h3>
      <blockquote v-if="ComEvents.length > 0">
        <ul>
          <li v-for="enm in ComEvents" :key="enm">
            <i class="fa-solid fa-bolt"></i>
            <span>{{ enm }}</span>
          </li>
        </ul>
      </blockquote>
      <Playground :com-type="comType" :example="example" />
    </template>
  </div>
</template>

<style scoped lang="scss">
  @use '@site0/tijs/sass/_all.scss' as *;

  .page-detail {
    @include flex-align-v-nowrap;
    padding: 6px;

    .detail-empty {
      padding: 2em;
      color: var(--ti-color-track);
    }

    > h3 {
      display: flex;
      align-items: center;
      padding: 4px 8px 8px;
      margin: 0;
      gap: 10px;

      .ti-icon {
        color: var(--ti-color-info);
      }
      .com-title {
        font-weight: 700;
        color: var(--ti-color-info);
      }
      .com-label {
        color: var(--ti-color-info);
        opacity: 0.78;
        font-size: 0.85em;
        font-weight: 400;
        flex: 1 1 auto;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .group-badge {
        font-style: normal;
        font-size: 11px;
        font-weight: 500;
        padding: 1px 8px;
        border-radius: 10px;
        background: var(--ti-color-info-r);
        color: var(--ti-color-info);
      }
    }

    > blockquote {
      background-color: var(--ti-color-bar);
      margin: 0 0 6px 0;
      padding: 4px 6px;
      border-radius: 6px;

      ul {
        @include flex-align;
        flex-wrap: wrap;
        gap: 4px;
        list-style: none;
        margin: 0;
        padding: 0;

        li {
          @include flex-align-nowrap;
          @include font-fixed;
          font-size: 11px;
          color: var(--ti-color-success-r);
          background-color: var(--ti-color-success);
          padding: 0 7px;
          line-height: 20px;
          border-radius: 10px;

          > i {
            font-size: 10px;
            margin-right: 4px;
          }
        }
      }
    }

    > .demo-playground {
      flex: 1 1 auto;
      min-height: 0;
    }
  }
</style>
