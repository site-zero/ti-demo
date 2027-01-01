import { Dicts, TiDict } from '@site0/tijs';
import { DD_COLOR_THEME } from './dd-color-theme';
import { DD_LANG } from './dd-lang';
import {
  DD_COUNTRY,
  DD_CURRENCY,
  DD_QUANTITY,
  DD_VOLUME_UNIT,
  DD_WEIGHT_UNIT,
} from './index';

function makeDictQuery(path: string) {
  return async (_dict: TiDict, hint: string, signal?: AbortSignal) =>
    new Promise<unknown[]>((resolve, reject) => {
      const host = 'http://localhost:8080';
      const url = `${host}/a/lookup/${path}&hint=${encodeURIComponent(hint)}`;
      fetch(url, { signal })
        .then((resp) => resp.json())
        .then((reo) => (reo.ok ? resolve(reo.data) : reject(reo)))
        .catch(reject);
    });
}

function createDemoDict(name: string, path: string) {
  Dicts.getOrCreate(
    Dicts.makeDictOptions({
      data: async () => Promise.resolve([]),
      query: makeDictQuery(path),
    }),
    name,
  );
}

/** 初始化演示字典（保持原有远端 lookup 与本地静态字典配置不变） */
export function installDemoDicts() {
  createDemoDict('hello', '/test?limit=10');
  createDemoDict('hello100', '/test?limit=100');
  Dicts.getOrCreate(Dicts.makeDictOptions({ data: DD_CURRENCY }), 'Currencies');
  Dicts.getOrCreate(Dicts.makeDictOptions({ data: DD_QUANTITY }), 'Quantities');
  Dicts.getOrCreate(Dicts.makeDictOptions({ data: DD_WEIGHT_UNIT }), 'WeightUnits');
  Dicts.getOrCreate(Dicts.makeDictOptions({ data: DD_VOLUME_UNIT }), 'VolumeUnits');
  Dicts.getOrCreate(Dicts.makeDictOptions({ data: DD_COUNTRY }), 'Countries');
  Dicts.getOrCreate(Dicts.makeDictOptions({ data: DD_LANG }), 'Languages');
  Dicts.getOrCreate(Dicts.makeDictOptions({ data: DD_COLOR_THEME }), 'ColorThemes');
}
