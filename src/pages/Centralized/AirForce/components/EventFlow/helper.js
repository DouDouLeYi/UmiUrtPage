/**
 * 异常信息列表下拉框后台返回字段
 * @type {{SECONDARY_HEAD_TYPE: string, SECONDARY_HEAD_DEVICE: string, END_TIME: string, BEGIN_TIME: string, SECONDARY_HEAD_STATE: string}}
 */
const EVENT_TYPE_KEY = {
  SECONDARY_HEAD_DEVICE: 'SecondaryHeadDevice',
  SECONDARY_HEAD_STATE: 'SecondaryHeadState',
  SECONDARY_HEAD_TYPE: 'EventType',
  TIME: 'time',
  SHEBEI: 'SheBei',
  BEGIN_TIME: 'beginTime',
  END_TIME: 'endTime',
};

export const isTRBoolean = function (attr) {
  return Object.prototype.toString.call(attr) === '[object Boolean]';
};

export { EVENT_TYPE_KEY };
