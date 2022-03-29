import { EVENT_CONTROL_ENUM } from '@/pages/Centralized/helper';
const EVENT_TYPE_NAME = {
  ...EVENT_CONTROL_ENUM,
  all: 'all',
};

const SORT_LIST = ['SecondaryHeadDevice', 'EventType', 'SecondaryHeadState'];

const KEYS_TYPE = {
  SecondaryHeadDevice: 'assetType',
  SecondaryHeadState: 'eventState',
  EventType: 'eventType',
  SheBei: 'assetNum',
};

const onOptionDataList = (data = [], keys = [], isUnit = false) => {
  let dataObj = {};
  let array = SORT_LIST.filter((y) => keys.includes(y)).map((n) => {
    return {
      code: KEYS_TYPE[n],
      list: data
        .filter((f) => f.type === n)
        .map((m) => {
          if (m.code === 'all') {
            return {
              title: m.desc,
              nType: 'all',
              codeOrder: m.codeOrder,
              isNumber: m.type === 'SecondaryHeadState',
              parent: data.filter((q) => q.type == m.type && q.code !== 'all').map((_n) => _n.code),
            };
          }
          dataObj[m.code] = isUnit ? 0 : Number(m.count);
          return {
            title: m.desc,
            nType: m.code,
            codeOrder: m.codeOrder,
            isNumber: m.type === 'SecondaryHeadState',
          };
        }),
    };
  });
  return { array, dataObj };
};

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

export { EVENT_TYPE_NAME, onOptionDataList, EVENT_TYPE_KEY };
