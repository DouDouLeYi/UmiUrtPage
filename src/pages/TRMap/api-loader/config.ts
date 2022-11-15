import type { Config } from './types';

export enum LoadStatus {
  /** 未加载 */
  notload = 'notload',
  /** 加载中 */
  loading = 'loading',
  /** 已加载 */
  loaded = 'loaded',
  /** 加载失败 */
  failed = 'failed',
}

export const defaultConfig: Config = {
  key: '5a8d77e1703016b45a758f6ab9467202',
  AMap: {
    version: '1.4.15',
    plugins: [],
  },
  AMapUI: {
    version: '1.1',
    plugins: [],
  },
  Loca: {
    version: '1.3.2',
  },
};
