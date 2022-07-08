import { getDvaApp } from 'umi';
const { NODE_ENV, TERMINAL_ENV, CLIENT_ENV } = process.env;
const IS_PRODUCTION = NODE_ENV === 'production';

/**
 *
 * @param category  分类  字符串
 * @param action    行为动作  字符串
 * @param other     其他字段   数组[字符串]
 */
export function trackEvent(category, action, other, fen) {
  window?._czc?.push(['_trackEvent', category, action, other, fen]);
}

export function CentralizedTrackEvent(event) {
  if (!IS_PRODUCTION) return;
  if (CLIENT_ENV !== 'release') return;
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode || '';
  trackEvent(
    '点击',
    `${menuCode === 'CenterMonitor' ? '集中监控' : '风电监控'}${event}`,
    getDvaApp()?._store?.getState()?.global?.configure?.currentUser?.name,
    1,
  );
}
