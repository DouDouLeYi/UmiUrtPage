/**
 * 埋点方法
 * @method statistical
 * @param category 事件类别，必填项，表示事件发生在谁身上
 * @param  action 事件操作
 * @param  label 事件标签
 * @param  value 事件值
 * @param  nodeid div元素id
 */
export const statistical = (category = '', action = '', label = '', value = '', nodeid = '') => {
  window._czc && window._czc.push(['_trackEvent', category, action, label, value, nodeid]);
};
