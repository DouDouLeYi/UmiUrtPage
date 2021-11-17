import { EVENT_ENUM, FAN_STATUS_ENUM } from '@/pages/Centralized/helper';
export const MATRIX_FAN_OPERATE_ENUM = {
  MATRIX_FAN_OPERATE_RECTANGLE: 'rectangle', //风机矩阵类型
  MATRIX_FAN_OPERATE_LINE: 'line', //风机线路类型
};

//三个状态筛选
export const MATRIX_FAN_STATUS_SELECT = {
  MATRIX_FAN_OPERATE_EVENT: 'event', //事件
  MATRIX_FAN_OPERATE_STATE: 'state', //类型
  MATRIX_FAN_OPERATE_TYPE: 'type', //判断是矩阵还是线路
};

//事件枚举
export const MATRIX_FAN_EVENTINFO = [
  EVENT_ENUM.ENUM_FAULT,
  EVENT_ENUM.ENUM_ALERT,
  EVENT_ENUM.ENUM_DEFECT,
  EVENT_ENUM.ENUM_WORKTICKET,
  EVENT_ENUM.ENUM_XDYX,
];

export const MATRIX_FAN_STATE = [
  {
    name: '发电运行',
    color: '#30D485',
    bg: 'rgba(48,212,133,.2)',
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN,
  },
  {
    name: '非计划停机',
    color: '#FD4F43',
    bg: 'rgba(253,79,67,.2)',
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN,
  },
  {
    name: '计划停机',
    color: '#FF9F0A',
    bg: 'rgba(255,159,10,.2)',
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN,
  },
  {
    name: '限电停机',
    color: '#BF5AF2',
    bg: 'rgba(191,90,242,.2)',
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN,
  },
  {
    name: '待机',
    color: '#18A0FB',
    bg: 'rgba(24,160,251,.2)',
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY,
  },
  {
    name: '通讯中断',
    color: '#9DA0A6',
    bg: 'rgba(255,255,255,.2)',
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS,
  },
];

export const ACTION_ENUM = {
  ACTION_OPERATE: 'operate',
  ACTION_ON_INIT: 'onInit',
  ACTION_FILTER: 'onFilter',
  ACTION_SELECT: 'onSelect',
};

export const MQTT_ENUM = {
  MQTT_EVENT: 'event',
  MQTT_EVENT_SCHEDULE: 'eventSchedule',
  MQTT_INDEXFANMESSAGE: 'indexFanMessage',
  MQTT_ENUM_GOPERATIONINDEXEN: 'GOperationIndexEn',
};

export const _MQTT_LIST_ = [
  { key: MQTT_ENUM.MQTT_INDEXFANMESSAGE, value: '/indexFanMessage', side: 'web' }, //进度条
  { key: MQTT_ENUM.MQTT_ENUM_GOPERATIONINDEXEN, value: '/status', side: 'web' }, //状态
  { key: MQTT_ENUM.MQTT_EVENT, value: '/event', side: '' }, //事件的
  { key: MQTT_ENUM.MQTT_EVENT_SCHEDULE, value: '/event/schedule', side: '' }, //五个点
];

export const useTReducer = (store, action) => {
  switch (action.type) {
    case ACTION_ENUM.ACTION_OPERATE:
      return { ...store, viewType: action.data };
    case ACTION_ENUM.ACTION_ON_INIT:
      return { ...store, isFist: false };
    case ACTION_ENUM.ACTION_FILTER:
      return { ...store, filterArray: action.data, selectAsset: '', isSelect: action.data[0] };
    case ACTION_ENUM.ACTION_SELECT:
      return { ...store, selectAsset: action.data };
    default:
      return { ...store };
  }
};
