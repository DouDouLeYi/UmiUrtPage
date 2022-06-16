//风机运行状态枚举
import styles from '@/pages/CentralizedControl/components/ModSingel/index.less';

const FAN_STATUS_ENUM = {
  FAN_STATUS_ENUM_RUN: 'run', // 运行
  FAN_STATUS_ENUM_PLAN_SHUT_DOWN: 'planShutdown',
  FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN: 'wrongPlanShutdown',
  FAN_STATUS_ENUM_STANDBY: 'standby', // 待机
  FAN_STATUS_ENUM_COMLOSS: 'comloss', // 通讯中断
  FAN_STATUS_ENUM_LIMIT_SHUTDOWN: 'limitShutdown',
  FAN_STATUS_ENUM_SHUTDOWN: 'shutDown', // 停机
  FAN_STATUS_ENUM_ALERT: 'alert', // 告警
  FAN_STATUS_ENUM_FAULT: 'fault', // 故障
  FAN_STATUS_ENUM_LIMITPOWER: 'limitPower', // 限功率
  FAN_STATUS_ENUM_DISPERSIONRATENORMAL: 'dispersionRateNormal', // 离散率正常
  FAN_STATUS_ENUM_ZEROCURRENT: 'zeroCurrent', // 零电流
  FAN_STATUS_ENUM_DISPERSIONRATEGOOD: 'dispersionRateGood', // 离散率良好
  FAN_STATUS_ENUM_DISPERSIONRATEABNORMAL: 'dispersionRateAbnormal', // 离散率异常
  FAN_STATUS_ENUM_DISPERSIONRATEBAD: 'dispersionRateBad', // 离散率差
  FAN_STATUS_ENUM_NORMAL: 'normal', // 正常
  FAN_STATUS_ENUM_DATAEXCEPTION: 'dataException', // 数据异常
};

export const STATUS_ENUM = {
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN]: { name: '', allBord: false, leftColor: '#30D485' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN]: {
    name: styles.planFault,
    allBord: true,
    color: '#FF9F0A',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN]: {
    name: styles.faultAni,
    allBord: true,
    color: '#FD4F43',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY]: { name: '', allBord: false, leftColor: '#18A0FB' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS]: { name: styles.breakUp, allBord: true },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN]: {
    name: '',
    allBord: false,
    leftColor: '#BF5AF2',
  },

  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_SHUTDOWN]: {
    name: '',
    allBord: false,
    leftColor: '#FD4F43',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_ALERT]: {
    name: '',
    allBord: false,
    leftColor: '#FFD60A',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_FAULT]: {
    name: styles.planFault,
    allBord: true,
    leftColor: '#FA752B',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMITPOWER]: {
    name: '',
    allBord: false,
    leftColor: '#BF5AF2',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATENORMAL]: {
    name: '',
    allBord: false,
    leftColor: '#30D485',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_ZEROCURRENT]: {
    name: '',
    allBord: false,
    leftColor: '#FD4F43',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATEGOOD]: {
    name: '',
    allBord: false,
    leftColor: '#18A0FB',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATEABNORMAL]: {
    name: '',
    allBord: false,
    leftColor: '#FFD60A',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATEBAD]: {
    name: '',
    allBord: false,
    leftColor: '#FA752B',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_NORMAL]: {
    name: '',
    allBord: false,
    leftColor: '#30D485',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DATAEXCEPTION]: {
    name: '',
    allBord: false,
    leftColor: '#FD4F43',
  },
};
//判断为空的状态
export const isEmpty = (val) => {
  return val.length == 0 ? '- -' : val;
};
