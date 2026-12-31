<script setup lang="ts">
  import { CssUtils, Dom, I18n, TiDroplist, TiIcon, TiInput } from '@site0/tijs';
  import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
  import { useDemoI18n } from '../../app/use-demo-i18n';
  import { buildNavItems, groupNavItemsByRace, NavItem } from './build-nav-items';
  import { filterNavItems, groupsForMode, isGroupValidForMode } from './nav-filter';
  import './nav.scss';
  //-----------------------------------------------------
  const ALL_VALUE = '__all__';
  const props = defineProps<{
    current?: string;
  }>();
  //-----------------------------------------------------
  const $el = useTemplateRef<HTMLElement>('el');
  const { lang, t } = useDemoI18n();

  const keyword = ref('');
  const searchComposing = ref(false);
  const modeFilter = ref('');
  const groupFilter = ref('');

  const baseItems = ref<NavItem[]>(buildNavItems());
  const totalCount = computed(() => baseItems.value.length);

  // TiDroplist 下拉项（value 用哨兵值代替空串，避免空值被组件当成清空态）
  const modeDropOptions = computed(() => [
    { value: ALL_VALUE, text: t('demo-nav-mode-all') },
    { value: 'full', text: 'full' },
    { value: 'site', text: 'site' },
    { value: 'admin', text: 'admin' },
  ]);
  const groupDropOptions = computed(() => [
    { value: ALL_VALUE, text: t('demo-nav-group-all') },
    ...groupsForMode(modeFilter.value).map((g) => ({ value: g as string, text: g as string })),
  ]);

  const modeDropValue = computed(() => modeFilter.value || ALL_VALUE);
  const groupDropValue = computed(() => groupFilter.value || ALL_VALUE);

  function onModeChange(val: unknown) {
    modeFilter.value = !val || val === ALL_VALUE ? '' : String(val);
  }
  function onGroupChange(val: unknown) {
    groupFilter.value = !val || val === ALL_VALUE ? '' : String(val);
  }

  // TiInput 搜索：用冒泡的原生 input + compositionstart/end 支持中文输入法即时过滤，不依赖 keydown/keyup
  function onSearchInputEvent(e: Event) {
    if (searchComposing.value || (e as InputEvent).isComposing) return;
    const target = e.target as HTMLInputElement | null;
    if (target && typeof target.value === 'string' && target.value !== keyword.value) {
      keyword.value = target.value;
    }
  }
  function onSearchCompositionStart() {
    searchComposing.value = true;
  }
  function onSearchCompositionEnd(e: CompositionEvent) {
    searchComposing.value = false;
    const target = e.target as HTMLInputElement | null;
    if (target && typeof target.value === 'string') {
      keyword.value = target.value;
    }
  }
  function onSearchChange(val: unknown) {
    const v = typeof val === 'string' ? val : '';
    if (v !== keyword.value) keyword.value = v;
  }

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
      <div class="search-row" data-testid="nav-search-input">
        <TiInput
          :value="keyword"
          :placeholder="t('demo-nav-search')"
          boxFontSize="s"
          v-on="{
            input: onSearchInputEvent,
            compositionstart: onSearchCompositionStart,
            compositionend: onSearchCompositionEnd,
          }"
          @change="onSearchChange" />
      </div>
      <div class="select-grid">
        <div class="filter-field">
          <span class="field-label">mode</span>
          <TiDroplist
            data-testid="nav-mode-drop"
            :value="modeDropValue"
            :options="modeDropOptions"
            boxFontSize="s"
            tipListMinWidth="160px"
            @change="onModeChange" />
        </div>
        <div class="filter-field">
          <span class="field-label">group</span>
          <TiDroplist
            data-testid="nav-group-drop"
            :value="groupDropValue"
            :options="groupDropOptions"
            boxFontSize="s"
            tipListMinWidth="160px"
            @change="onGroupChange" />
        </div>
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
              <TiIcon class="nav-icon" :value="it.icon" />
              <span :title="`${it.name} (${it.group})`">{{ it.label }}</span>
            </RouterLink>
          </div>
        </section>
      </template>

      <div v-if="groups.length === 0" class="nav-empty">
        <p>{{ t('demo-nav-empty') }}</p>
        <a class="clear-link" data-testid="nav-empty-clear" @click="clearFilters">{{ t('demo-nav-clear') }}</a>
      </div>
    </div>

    <aside class="nav-foot">
      <span class="count-text" data-testid="nav-count">{{ filteredItems.length }} / {{ totalCount }} {{ t('demo-nav-unit') }}</span>
      <a v-if="hasFilter" class="link-icon" data-testid="nav-clear" :title="t('demo-nav-clear')" @click="clearFilters">
        <i class="fas fa-filter-circle-xmark"></i>
      </a>
      <a :title="t('demo-nav-locate')" @click.left="autoScrollCurrentIntoView('center')">
        <i class="fas fa-crosshairs"></i>
      </a>
    </aside>
  </nav>
</template>
