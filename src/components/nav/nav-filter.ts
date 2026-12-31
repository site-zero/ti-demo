import { ComGroup, COM_GROUP_OF_COM_TYPE, COM_GROUPS, mode_map } from '@site0/tijs/meta';

/** 虚拟自定义分组：ti-demo 自带的 Demo* 组件（无 tijs 内置 group）归入这里 */
export const DEMO_GROUP = 'demo' as const;

export interface NavFilterState {
  keyword: string;
  /** '' 表示全部模式 */
  mode: string;
  /** '' 表示全部 group */
  group: string;
}

export interface NavFilterableItem {
  name: string;
  /** 用于展示的文本（已解析 i18n 或原文） */
  label: string;
  /** 英文名与中文名（用于跨语言关键字搜索） */
  enLabel?: string;
  zhLabel?: string;
  tags?: string[];
  group?: string;
}

/** mode 下拉的可选值（不含「全部」） */
export const BUILTIN_MODES = Object.keys(mode_map);

/** 给定 mode 下允许的 group 列表；mode 为空时返回全部 14 个内置 group */
export function groupsForMode(mode: string): readonly ComGroup[] {
  if (!mode) return COM_GROUPS;
  const groups = (mode_map as Record<string, readonly ComGroup[] | undefined>)[mode];
  return groups ? [...groups] : COM_GROUPS;
}

/** 解析条目所属 group：优先内置映射，其次显式 group，最后归入 demo 虚拟组 */
export function resolveItemGroup(item: { name: string; group?: string }): string {
  if (COM_GROUP_OF_COM_TYPE[item.name]) return COM_GROUP_OF_COM_TYPE[item.name];
  if (item.group) return item.group;
  return DEMO_GROUP;
}

/** 判断给定 group 在该 mode 下是否仍然合法（不合法时需重置为全部 ''） */
export function isGroupValidForMode(mode: string, group: string): boolean {
  if (!group) return true;
  if (group === DEMO_GROUP) return true;
  return groupsForMode(mode).some((g) => g === group);
}

/**
 * 纯导航过滤（关键字 / mode / group 三者 AND）：
 * - 关键字：忽略大小写匹配控件名、中文名、英文名、已解析显示名或 tags；
 * - mode：对内置 group 限定在 mode_map[mode] 内；demo 虚拟组不受 mode 排除；
 * - group：指定具体 group 时精确匹配（因此 demo 组只在 group='' 时出现）。
 */
export function filterNavItems<T extends NavFilterableItem>(items: readonly T[], filter: NavFilterState): T[] {
  const kw = (filter.keyword || '').trim().toLowerCase();
  const modeGroups = groupsForMode(filter.mode);
  const modeAll = !filter.mode;

  return items.filter((item) => {
    const group = resolveItemGroup(item);
    if (kw) {
      const hitText = [item.name, item.label, item.enLabel || '', item.zhLabel || ''].some((s) =>
        s.toLowerCase().includes(kw),
      );
      const hitTag = (item.tags || []).some((t) => t.toLowerCase().includes(kw));
      if (!hitText && !hitTag) return false;
    }
    if (!modeAll && group !== DEMO_GROUP && !modeGroups.includes(group as ComGroup)) {
      return false;
    }
    if (filter.group && group !== filter.group) {
      return false;
    }
    return true;
  });
}
