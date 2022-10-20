import emitter from '#/utils/events';

export const HANDLE_ENUM = {
  SUB_MENU_CODE: 'subMenuCode', //根据统计时长的menucode
  SUB_CHECK_CODE: 'subCheckFeed', //统计
  SUB_LOGOUT: 'subLogout', //统计
  SUB_HISTORY: 'subHistory', // 跳转页面
  SUB_AMAP: 'subAmap', // 加载地图
};

export const onCheckFeed = function (data) {
  emitter.emit('onInteractive', { type: HANDLE_ENUM.SUB_CHECK_CODE, data: data });
};

export const OnSubChangeMenuCode = function (data) {
  emitter.emit('onInteractive', { type: HANDLE_ENUM.SUB_CHECK_CODE, data: data });
};
export const OnSubLogout = function (data) {
  emitter.emit('onInteractive', { type: HANDLE_ENUM.SUB_LOGOUT, data: data });
};

export const OnHistory = function (data) {
  emitter.emit('onInteractive', { type: HANDLE_ENUM.SUB_HISTORY, data: data });
};

export const OnLoadAmap = function (data, callBack) {
  emitter.emit('onInteractive', { type: HANDLE_ENUM.SUB_AMAP, data: data, callBack });
};
