import { EVENT_ENUM } from '@/pages/Centralized/helper';
import styles from './components/modSingel/index.less';
import { FAN_STATUS_ENUM } from '@/pages/Centralized/helper';
import EventFlow from '@/pages/Centralized/AirForce/components/EventFlow';
import LimitShot from './components/LimitShot';
export const MATRIX_ENUM = {
  MATRIX_FAN: 'Draught', //风机
};
//风机运行状态枚举
export const STATUS_ENUM = {
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN]: { name: '', allBord: false, leftColor: '#30D485' }, //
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
//图标枚举
export const MOLD_ENUM = {
  [EVENT_ENUM.ENUM_FAULT]: { iconType: 'iconguzhang', styleText: styles.iconFault },
  [EVENT_ENUM.ENUM_ALERT]: { iconType: 'icongaojing', styleText: styles.iconAlert },
  [EVENT_ENUM.ENUM_XDYX]: { iconType: 'iconxiandianyunhang', styleText: styles.iconXian },
};
//判断为空的状态
export const isEmpty = (val) => {
  return val.length == 0 ? '- -' : val;
};

export const HEAD_ARRAY = [
  {
    key: 'name',
    name: '名称',
    sort: 1,
    unit: '',
  },
  {
    key: 'realState',
    name: '运行状态',
    sort: 1.5,
    status: 'state',
  },
  {
    key: 'WT1',
    name: '环境温度',
    sort: 2,
    unit: '℃',
  },
  {
    key: 'WT2',
    name: '实时风速',
    sort: 3,
    unit: 'm/s',
  },
  {
    key: 'WT51',
    name: '实际有功功率',
    sort: 4,
    unit: 'kW',
  },
  {
    key: 'WT3',
    name: '日发电量',
    sort: 5,
    unit: 'kWh',
  },
];
//风机弹窗底部枚举
export const MOLD_BOTTOM_ENUM = {
  MOLD_BOTTOM_NAME: 'name',
  MOLD_BOTTOM_TEMPERATURE: 'WT1',
  MOLD_BOTTOM_WIND: 'WT2',
  MOLD_BOTTOM_GONG: 'WT51',
  MOLD_BOTTOM_DIAN: 'WT3',
};
// 事件弹窗枚举
const paramFun = (type, title, equipmentType, comp) => {
  return {
    param: {
      title,
      _eventSelectData: {
        assetNum: '',
        assetType: 'generate',
        eventState: 'notEliminated',
        eventType: type,
      },
      _otherParams: {
        deptNum: '',
      },
      _props: {
        dicUrl: '/new-control/secondary/console',
        equipmentType: equipmentType,
        pageType: '',
      },
    },
    comp,
  };
};
export const MOLD_MODAL_ENUM = {
  [EVENT_ENUM.ENUM_FAULT]: {
    param: paramFun(EVENT_ENUM.ENUM_FAULT, '事件', EVENT_ENUM.ENUM_FAULT, EventFlow),
  },
  [EVENT_ENUM.ENUM_ALERT]: {
    param: paramFun(EVENT_ENUM.ENUM_ALERT, '事件', EVENT_ENUM.ENUM_ALERT, EventFlow),
  },
  [EVENT_ENUM.ENUM_DEFECT]: {
    param: paramFun(EVENT_ENUM.ENUM_DEFECT, '事件', EVENT_ENUM.ENUM_DEFECT, EventFlow),
  },
  [EVENT_ENUM.ENUM_WORKTICKET]: {
    param: paramFun(EVENT_ENUM.ENUM_WORKTICKET, '事件', EVENT_ENUM.ENUM_WORKTICKET, EventFlow),
  },
  [EVENT_ENUM.ENUM_XDYX]: {
    param: paramFun(EVENT_ENUM.ENUM_XDYX, '限功率运行', EVENT_ENUM.ENUM_XDYX, LimitShot),
  },
};

export const AVERAGE_ENUM = [
  { name: '容量', unit: 'MW', type: 'eDingGongLv' },
  { name: '平均风速', unit: 'm/s', type: 'WT2' },
  { name: '总有功', unit: 'MW', type: 'WT51' },
  { name: '日发电量', unit: '万kWh', type: 'WT3' },
];

export const itemSize = ({ height = 0, width = 0, oW = 140, oH = 60 }, autoH = false) => {
  let lastWidth = width - 5;
  let wNum = Math.floor(lastWidth / oW);
  let lW = Math.floor(lastWidth / wNum);
  let hNum = 0;
  let lH = 0;
  if (autoH) {
    hNum = Math.ceil((height - 2) / oH);
    lH = Math.floor((height - 2) / hNum);
  }
  return { width: lW - 1, height: autoH ? lH : Math.floor((oH * lW) / oW) };
};
