//风机运行状态枚举
import styles from '@/pages/CentralizedControl/components/ModSingel/index.less';

const FAN_STATUS_ENUM = {
  FAN_STATUS_ENUM_RUN: 'run',
  FAN_STATUS_ENUM_PLAN_SHUT_DOWN: 'planShutdown',
  FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN: 'wrongPlanShutdown',
  FAN_STATUS_ENUM_STANDBY: 'standby',
  FAN_STATUS_ENUM_COMLOSS: 'comloss',
  FAN_STATUS_ENUM_LIMIT_SHUTDOWN: 'limitShutdown',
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
};
//判断为空的状态
export const isEmpty = (val) => {
  return val.length == 0 ? '- -' : val;
};
