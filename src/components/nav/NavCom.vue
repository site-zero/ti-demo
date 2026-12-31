<script setup lang="ts">
  import { CssUtils, Dom, I18n, TiIcon } from '@site0/tijs';
  import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
  import { useDemoI18n } from '../../app/use-demo-i18n';
  import { buildNavItems, groupNavItemsByRace, NavItem } from './build-nav-items';
  import { filterNavItems, groupsForMode, isGroupValidForMode } from './nav-filter';
  import './nav.scss';
  //-----------------------------------------------------
  const props = defineProps<{
    current?: string;
  }>();
  //-----------------------------------------------------
  const $el = useTemplateRef<HTMLElement>('el');
  const { lang, t } = useDemoI18n();

  const keyword = ref('');
  const modeFilter = ref('');
  const groupFilter = ref('');

  const baseItems = ref<NavItem[]>(buildNavItems());
  const totalCount = computed(() => baseItems.value.length);

  const groupOptions = computed(() => groupsForMode(modeFilter.value));

  // 带显示名的条目；lang 变化时重新解析 i18n 名称
  const labeledItems = computed(() => {
    void lang.value;
    return baseItems.value.map((it) => ({
      ...it,
      label: I18n.text(it.text || it.name),
    }));
  });

  const filteredItems = computed(() =>
    filterNavItems(labeledItems.value, {
      keyword: keyword.value,
      mode: modeFilter.value,
      group: groupFilter.value,
    }),
  );

  const groups = computed(() => groupNavItemsByRace(filteredItems.value));

  const hasFilter = computed(() => Boolean(keyword.value.trim() || modeFilter.value || groupFilter.value));

  watch(modeFilter, (m) => {
    if (!isGroupValidForMode(m, groupFilter.value)) {
      groupFilter.value = '';
    }
  });

  function clearFilters() {
    keyword.value = '';
    modeFilter.value = '';
    groupFilter.value = '';
  }
  //-----------------------------------------------------
  function getItemClass(it: NavItem) {
    const re = CssUtils.mergeClassName((it.tags || []).map((tag) => `is-${tag}`));
    if (it.name === props.current) {
      re['is-current'] = true;
    }
    return re;
  }
  //-----------------------------------------------------
  type ScrollBlock = 'start' | 'center' | 'end' | 'nearest';
  function autoScrollCurrentIntoView(block: ScrollBlock = 'nearest', inline: ScrollBlock = 'nearest') {
    if (!$el.value) return;
    const el = Dom.find('.is-current', $el.value);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block, inline });
    }
  }
  //-----------------------------------------------------
  watch(
    () => props.current,
    () => {
      setTimeout(() => autoScrollCurrentIntoView(), 100);
    },
  );
  onMounted(() => {
    setTimeout(() => autoScrollCurrentIntoView('center'), 50);
  });
</script>

<template>
  <nav ref="el" class="demo-nav">
    <div class="nav-filter">
      <div class="search-box">
        <i class="fas fa-magnifying-glass"></i>
        <input
          v-model="keyword"
          type="search"
          :placeholder="t('demo-nav-search')"
          :aria-label="t('demo-nav-search')"
          data-testid="nav-search" />
      </div>
      <div class="select-grid">
        <label class="filter-field">
          <span>mode</span>
          <select v-model="modeFilter" data-testid="nav-mode">
            <option value="">{{ t('demo-nav-mode-all') }}</option>
            <option value="full">full</option>
            <option value="site">site</option>
            <option value="admin">admin</option>
          </select>
        </label>
        <label class="filter-field">
          <span>group</span>
          <select v-model="groupFilter" data-testid="nav-group">
            <option value="">{{ t('demo-nav-group-all') }}</option>
            <option v-for="g in groupOptions" :key="g" :value="g">{{ g }}</option>
          </select>
        </label>
      </div>
    </div>

    <div class="nav-scroller">
      <template v-for="grp in groups" :key="grp.race">
        <h3>
          {{ grp.text }} <em>× {{ grp.items.length }}</em>
        </h3>
        <section class="nav-items-grid">
          <div v-for="it in grp.items" :key="it.name" :class="getItemClass(it)" class="nav-item" :data-com="it.name">
            <RouterLink :to="it.href">
              <TiIcon class="s24" :value="it.icon" />
              <span :title="`${it.name} (${it.group})`">{{ it.label }}</span>
            </RouterLink>
          </div>
        </section>
      </template>

      <div v-if="groups.length === 0" class="nav-empty">
        <p>{{ t('demo-nav-empty') }}</p>
        <button type="button" data-testid="nav-empty-clear" @click="clearFilters">{{ t('demo-nav-clear') }}</button>
      </div>
    </div>

    <aside class="nav-foot">
      <span class="count-text" data-testid="nav-count">{{ filteredItems.length }} / {{ totalCount }} {{ t('demo-nav-unit') }}</span>
      <button
        v-if="hasFilter"
        type="button"
        class="link-btn"
        data-testid="nav-clear"
        :title="t('demo-nav-clear')"
        @click="clearFilters">
        <i class="fas fa-filter-circle-xmark"></i>
      </button>
      <a :title="t('demo-nav-locate')" @click.left="autoScrollCurrentIntoView('center')">
        <i class="fas fa-crosshairs"></i>
      </a>
    </aside>
  </nav>
</template>
