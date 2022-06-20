/**
 * 异常信息列表下拉框后台返回字段
 * @type {{SECONDARY_HEAD_TYPE: string, SECONDARY_HEAD_DEVICE: string, END_TIME: string, BEGIN_TIME: string, SECONDARY_HEAD_STATE: string}}
 */
const eventSecondSelectCodeModal = {
  assetType: 'assetType',
  manageStatus: 'manageStatus',
  type: 'type',
  time: 'time',
  asset: 'asset',
  beginTime: 'beginTime',
  endTime: 'endTime',
};

export const STATIC_CODE = {
  STATIC_TABS: 'tabs',
  STATIC_ALL: 'all',
  STATIC_ELIMINATE: 'eliminate',
  STATIC_NOTELIMINATED: 'notEliminated',
};
export const menuCodeModal = {
  G0001: 'notEliminated',
};

export const isTRBoolean = function (attr) {
  return Object.prototype.toString.call(attr) === '[object Boolean]';
};

export { eventSecondSelectCodeModal };
