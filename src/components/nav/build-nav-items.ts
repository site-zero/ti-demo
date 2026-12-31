import { TiComRace, tiFindComponents } from '@site0/tijs';
import _ from 'lodash';
import { Ref } from 'vue';
import { DEMO_GROUP, resolveItemGroup } from './nav-filter';

export interface NavItem {
  name: string;
  icon: string;
  href: string;
  text?: string;
  label: string;
  enLabel?: string;
  zhLabel?: string;
  race: TiComRace | string;
  group?: string;
  tags?: string[];
}

export type NavItemGroup = {
  race: TiComRace | string;
  text: string;
  items: NavItem[];
};

/** 构建基础导航条目（不 cloneDeep 组件 SFC 实例，仅抽取展示所需字段） */
export function buildNavItems(): NavItem[] {
  const items: NavItem[] = [];
  for (const comInfo of tiFindComponents()) {
    if (comInfo.asInner || comInfo.race === TiComRace.INNER) continue;
    const i18nKey = /^i18n:(.+)$/.exec(comInfo.text || '')?.[1];
    const enLabel = (i18nKey && (comInfo.i18n?.en_us?.[i18nKey] as string | undefined)) || comInfo.text || '';
    const zhLabel =
      (i18nKey && ((comInfo.i18n?.zh_cn?.[i18nKey] as string | undefined) || (comInfo.i18n?.zh_hk?.[i18nKey] as string | undefined))) || '';
    items.push({
      name: comInfo.name || '',
      icon: comInfo.icon || 'fas-question',
      href: `/${comInfo.name}`,
      text: comInfo.text,
      label: comInfo.text || comInfo.name || '',
      enLabel,
      zhLabel,
      race: comInfo.race,
      // 注意 TiComImpl 会把缺省 group 兜底为 'basic'，非内置组必须通过名称白名单判定归入 demo 组
      group: resolveItemGroup({ name: comInfo.name || '' }),
      tags: (comInfo as { tags?: string[] }).tags,
    });
  }
  return _.sortBy(items, 'name');
}

/** 按 race 归类（保持原有展示习惯，INPUT/VIEW 等） */
export function groupNavItemsByRace(items: NavItem[]): NavItemGroup[] {
  const itemMap: Record<string, NavItem[]> = {};
  for (const it of items) {
    const key = String(it.race || DEMO_GROUP);
    (itemMap[key] ||= []).push(it);
  }
  return Object.entries(itemMap)
    .map(([race, list]) => ({ race: race as TiComRace, text: race, items: list }))
    .reverse();
}

/** 兼容旧签名的纯构建函数（静态分组，不带过滤） */
export function buildNavItemGroups(_com_count?: Ref<number>) {
  const items = buildNavItems();
  if (_com_count) _com_count.value = items.length;
  return groupNavItemsByRace(items);
}
