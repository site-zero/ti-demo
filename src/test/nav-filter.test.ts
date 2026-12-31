import { COM_GROUPS } from '@site0/tijs/meta';
import { describe, expect, it } from 'vitest';
import {
  DEMO_GROUP,
  filterNavItems,
  groupsForMode,
  isGroupValidForMode,
  resolveItemGroup,
} from '../components/nav/nav-filter';

const sample = [
  { name: 'TiButton', label: '按钮', group: 'basic' },
  { name: 'TiTable', label: '表格', group: 'data-table' },
  { name: 'TiInputDate', label: '日期输入', group: 'form-date' },
  { name: 'DemoModal', label: 'Demo Modal', group: DEMO_GROUP },
];

describe('nav-filter', () => {
  it('mode_map 常量可用且 group 列表随 mode 收窄', () => {
    expect(COM_GROUPS.length).toBe(14);
    expect(groupsForMode('')).toHaveLength(14);
    expect(groupsForMode('site')).toEqual(['basic', 'layout', 'html-content']);
    expect(groupsForMode('admin')).toContain('data-table');
    expect(groupsForMode('admin')).not.toContain('map');
  });

  it('关键字同时匹配英文名与中文标签（忽略大小写）', () => {
    const byName = filterNavItems(sample, { keyword: 'tibut', mode: '', group: '' });
    expect(byName.map((i) => i.name)).toEqual(['TiButton']);
    const byLabel = filterNavItems(sample, { keyword: '日期', mode: '', group: '' });
    expect(byLabel.map((i) => i.name)).toEqual(['TiInputDate']);
  });

  it('中文界面下仍能搜英文名称，且支持 tags 搜索', () => {
    const items = [
      { name: 'TiInputColor', label: '颜色框', enLabel: 'Color Input', zhLabel: '颜色框', tags: ['scaffold'] },
      { name: 'TiTreeTable', label: '树状表格', enLabel: 'Tree Table', zhLabel: '树状表格', tags: ['ing'] },
    ];
    expect(filterNavItems(items, { keyword: 'color', mode: '', group: '' }).map((i) => i.name)).toEqual(['TiInputColor']);
    expect(filterNavItems(items, { keyword: '颜色', mode: '', group: '' }).map((i) => i.name)).toEqual(['TiInputColor']);
    expect(filterNavItems(items, { keyword: 'scaffold', mode: '', group: '' }).map((i) => i.name)).toEqual([
      'TiInputColor',
    ]);
    expect(filterNavItems(items, { keyword: 'ING', mode: '', group: '' }).map((i) => i.name)).toEqual(['TiTreeTable']);
  });

  it('mode 过滤只保留该 mode 下的内置 group，Demo 组件在未指定 group 时仍显示', () => {
    const site = filterNavItems(sample, { keyword: '', mode: 'site', group: '' });
    expect(site.map((i) => i.name)).toEqual(['TiButton', 'DemoModal']);
  });

  it('指定具体内置 group 时精确匹配且排除 Demo 组件', () => {
    const basicOnly = filterNavItems(sample, { keyword: '', mode: 'site', group: 'basic' });
    expect(basicOnly.map((i) => i.name)).toEqual(['TiButton']);

    const tableInSite = filterNavItems(sample, { keyword: '', mode: 'site', group: 'data-table' });
    expect(tableInSite).toHaveLength(0); // group 本身不在 mode 下时交集为空
  });

  it('isGroupValidForMode 正确判断是否需要重置 group', () => {
    expect(isGroupValidForMode('site', '')).toBe(true);
    expect(isGroupValidForMode('site', 'basic')).toBe(true);
    expect(isGroupValidForMode('site', 'map')).toBe(false);
  });

  it('resolveItemGroup 优先内置映射，未知自定义组件落入 demo 组', () => {
    expect(resolveItemGroup({ name: 'TiButton' })).toBe('basic');
    expect(resolveItemGroup({ name: 'DemoTips' })).toBe(DEMO_GROUP);
    expect(resolveItemGroup({ name: 'CustomX', group: 'layout' })).toBe('layout');
  });
});
