const SECONDARY_HEAD_STATE = {
  notEliminated: 'notEliminated',
  eliminate: 'eliminate',
  zero: '0',
  one: '1',
  two: '2',
};

const EVENT_STATE = {
  //集控的
  [SECONDARY_HEAD_STATE.notEliminated]: '未消除',
  [SECONDARY_HEAD_STATE.eliminate]: '已消除',
  //光伏和储能的
  [SECONDARY_HEAD_STATE.zero]: '未确认',
  [SECONDARY_HEAD_STATE.one]: '已确认',
  [SECONDARY_HEAD_STATE.two]: '已清除',
};

const DEVICE_TYPE = {
  // TODO
  generate: '发电设备',
  substation: '变电设备',
};

const TIME = {
  years: [
    { code: 'days', value: '天' },
    { code: 'hours', value: '小时' },
  ],
  months: [
    { code: 'days', value: '天' },
    { code: 'hours', value: '小时' },
  ],
  days: [
    { code: 'days', value: '天' },
    { code: 'hours', value: '小时' },
  ],
  hours: [
    { code: 'hours', value: '小时' },
    { code: 'minutes', value: '分钟' },
  ],
  minutes: [{ code: 'minutes', value: '分钟' }],
};

export { EVENT_STATE, DEVICE_TYPE, TIME, SECONDARY_HEAD_STATE };
