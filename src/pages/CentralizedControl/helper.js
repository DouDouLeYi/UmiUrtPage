import React from 'react';
import AMapPage from './pages/Centralized/AMapPage.jsx';
import MatrixPage from './pages/Centralized/MatrixPage.jsx';
import TopologyPage from './pages/Centralized/TopologyPage.jsx';
import photovoltaic from './pages/PvControl/photovoltaic.jsx';
import CenterMonitor from './pages/SecondaryPage/CenterMonitor.jsx';
import StationMonitor from './pages/SecondaryPage/StationMonitor.jsx';
import icon_status_bg_g from '@/pages/CentralizedControl/assets/icon_status_bg_g.jpg';
import icon_gz from '@/pages/CentralizedControl/assets/icon_gz.png';
import icon_jx from '@/pages/CentralizedControl/assets/icon_jx.png';
import icon_xd from '@/pages/CentralizedControl/assets/icon_xd.png';
import icon_lx from '@/pages/CentralizedControl/assets/icon_lx.jpg';
import icon_dj from '@/pages/CentralizedControl/assets/icon_dj.png';
import icon_fan from '@/pages/CentralizedControl/assets/icon_fan.jpg';
import icon_kf from '@/pages/CentralizedControl/assets/icon_kf.jpg';
import icon_syz from '@/pages/CentralizedControl/assets/icon_syz.jpg';
import icon_gjICON from '@/pages/CentralizedControl/assets/icon_gjICON.png';
import icon_gzICON from '@/pages/CentralizedControl/assets/icon_gzICON.png';
import icon_qxICON from '@/pages/CentralizedControl/assets/icon_qxICON.png';
import icon_gzpICON from '@/pages/CentralizedControl/assets/icon_gzpICON.png';
import icon_xdyxICON from '@/pages/CentralizedControl/assets/icon_xdyxICON.png'; // 紫色
import icon_cxdyxICON from '@/pages/CentralizedControl/assets/icon_cxdyxICON.jpg';
import { EQUIPMENT_STATUS_ENUM } from '@/pages/helper'; // 紫色

export const ThemeContext = React.createContext(null);

export let env = CLIENT_ENV === 'dev' ? 'test' : CLIENT_ENV;

export const DEPT_CODE_ENUM = {
  StationMonitor: 'StationMonitor', // 风电场
  CenterMonitor: 'CenterMonitor', // 集中监控
  G0001: 'G0001', // 风机
  SYZ01: 'SYZ01', // 升压站
  E02J1: 'E02J1', // 汇流箱
  E02I1: 'E02I1', // 集中式逆变器
  '02I2': '02I2', // 组串式逆变器
  E02L1: 'E02L1', // 光伏组串
  DeptView: 'DeptView', // 场站视图
  DeptFanView: 'DeptFanView', // 矩阵视图
  notEliminated: 'notEliminated',

  radio: 'radio',
  checkbox: 'checkbox',
  all: 'all',
  asset: 'asset',
  manageStatus: 'manageStatus',
  EnergyStorageDeviceMonitoring: 'EnergyStorageDeviceMonitoring',
};

export const MATRIX_FAN_OPERATE_ENUM = {
  MATRIX_FAN_OPERATE_RECTANGLE: 'rectangle', //风机矩阵类型
  MATRIX_FAN_OPERATE_LINE: 'line', //风机线路类型
};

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

export const modularCodeModal = {
  assetStatus: {
    [DEPT_CODE_ENUM.StationMonitor]: 'StationMonitorDeviceStatus',
    [DEPT_CODE_ENUM.CenterMonitor]: 'CenterMonitorDeviceStatus',
  },
};

// 项目选择模式
export const selectDeptMenuCodeModal = {
  [DEPT_CODE_ENUM.radio]: [DEPT_CODE_ENUM.StationMonitor],
  [DEPT_CODE_ENUM.checkbox]: [DEPT_CODE_ENUM.CenterMonitor],
  [DEPT_CODE_ENUM.all]: [DEPT_CODE_ENUM.CenterMonitor],
};

// 按钮权限
export const buttonPermissionsCodeModal = {
  [DEPT_CODE_ENUM.StationMonitor]: {
    success: 'StationMonitorAlertConfirmed',
    clear: 'StationMonitorAlertDelete',
  },
  [DEPT_CODE_ENUM.CenterMonitor]: {
    success: 'CenterMonitorAlertConfirmed',
    clear: 'CenterMonitorAlertDelete',
  },
  [DEPT_CODE_ENUM.EnergyStorageDeviceMonitoring]: {
    success: 'EnergyStorageDeviceMonitoringAlertConfirmed',
    clear: 'EnergyStorageDeviceMonitoringAlertDelete',
  },
};

// 页面视图
export const pageViewCodeModal = {
  [DEPT_CODE_ENUM.StationMonitor]: {
    DeptView: AMapPage,
    WiringDiagram: TopologyPage,
    DeptFanView: MatrixPage,
  },
  [DEPT_CODE_ENUM.CenterMonitor]: {
    photovoltaic: photovoltaic,
  },
  [DEPT_CODE_ENUM.EnergyStorageDeviceMonitoring]: {},
};

export const SecondPagesCodeStyleModal = {
  [DEPT_CODE_ENUM.StationMonitor]: {
    // 风电场
    style: {},
    Com: StationMonitor,
  },
  [DEPT_CODE_ENUM.CenterMonitor]: {
    // 光伏
    style: {},
    Com: CenterMonitor,
  },
  [DEPT_CODE_ENUM.asset]: {
    // 设备
    style: {},
  },
};

// mqtt prefix
export const MQTT_PREFIX_ENUM = {
  ENUM_PREFIX_WIRING: 'wiringDiagram',
};
// mqtt topic
export const MQTT_TOPIC_ENUM = {
  wiringDiagram: { key: MQTT_PREFIX_ENUM.ENUM_PREFIX_WIRING, value: '/wiringDiagram', side: 'web' }, // 一次接线图
};

/**
 * 风电场监控
 * @type {{G: {keyName: string, key: string, enum: string}, storageRoom: {keyName: string, key: string, enum: string}, boosterStationEn: {keyName: string, key: string, enum: string}}}
 */
// 设备类型
export const assetCodeModal = {
  [DEPT_CODE_ENUM.G0001]: {
    key: DEPT_CODE_ENUM.G0001,
    keyName: '风机',
    icon: icon_fan,
  },
  storageRoom: {
    key: 'storageRoom',
    keyName: '库房',
    icon: icon_kf,
  },
  [DEPT_CODE_ENUM.SYZ01]: {
    key: DEPT_CODE_ENUM.SYZ01,
    keyName: '升压站',
    icon: icon_syz,
  },
};

// 设备运行状态
export const FAN_STATUS_ENUM = {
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

export const REVEAL_DATA = {
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN]: {
    color: '#30D485',
    bgColor: '#759B89',
    conColor: '#30D485',
    opacity: '20',
    url: icon_status_bg_g,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN]: {
    color: '#FD4F43',
    conColor: '#FD4F43',
    bgColor: '#915854',
    opacity: '20',
    url: icon_gz,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN]: {
    color: '#FF9F0A',
    conColor: '#FF9F0A',
    bgColor: '#876B40',
    opacity: '20',
    url: icon_jx,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN]: {
    color: '#BF5AF2',
    conColor: '#BF5AF2',
    bgColor: '#7E5991',
    opacity: '20',
    url: icon_xd,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY]: {
    color: '#18A0FB',
    conColor: '#18A0FB',
    bgColor: '#5D96BC',
    opacity: '20',
    url: icon_lx,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS]: {
    color: '#9DA0A6',
    conColor: '#9DA0A6',
    bgColor: '#878B93',
    opacity: '20',
    url: icon_dj,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_SHUTDOWN]: {
    color: '#FD4F43',
    conColor: '#FD4F43',
    bgColor: '#FD4F43',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_ALERT]: {
    color: '#FFD60A',
    conColor: '#FFD60A',
    bgColor: '#FFD60A',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_FAULT]: {
    color: '#FA752B',
    conColor: '#FA752B',
    bgColor: '#FA752B',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMITPOWER]: {
    color: '#BF5AF2',
    conColor: '#BF5AF2',
    bgColor: '#BF5AF2',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATENORMAL]: {
    color: '#30D485',
    conColor: '#30D485',
    bgColor: '#30D485',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_ZEROCURRENT]: {
    color: '#FD4F43',
    conColor: '#FD4F43',
    bgColor: '#FD4F43',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATEGOOD]: {
    color: '#18A0FB',
    conColor: '#18A0FB',
    bgColor: '#18A0FB',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATEABNORMAL]: {
    color: '#FFD60A',
    conColor: '#FFD60A',
    bgColor: '#FFD60A',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DISPERSIONRATEBAD]: {
    color: '#FA752B',
    conColor: '#FA752B',
    bgColor: '#FA752B',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_NORMAL]: {
    color: '#30D485',
    conColor: '#30D485',
    bgColor: '#30D485',
    opacity: '20',
    url: '',
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_DATAEXCEPTION]: {
    color: '#FD4F43',
    conColor: '#FD4F43',
    bgColor: '#FD4F43',
    opacity: '20',
    url: '',
  },
};

// 事件类型
export const eventCodeModal = {
  fault: 'fault',
  alert: 'alert',
  defect: 'defect',
  workTicket: 'workTicket',
  FaultEn: 'FaultEn',
  WarnEn: 'WarnEn',
  DefectEn: 'DefectEn',
  WorkTicketEn: 'WorkTicketEn',
  limitRun: 'limitRun',
};

export const MARKER_INFO_EVENT_LIST = {
  [eventCodeModal.fault]: {
    color: '#EB5757',
    bg: '#EB5757',
    key: eventCodeModal.fault,
    icon: icon_gjICON,
    iconName: 'iconguzhang',
    name: '故障',
  },
  [eventCodeModal.alert]: {
    color: '#CFAD00',
    bg: '#CFAD00',
    key: eventCodeModal.alert,
    icon: icon_gzICON,
    name: '告警',
    iconName: 'icongaojing',
  },
  [eventCodeModal.defect]: {
    color: '#EA786D',
    bg: '#EA786D',
    key: eventCodeModal.defect,
    icon: icon_qxICON,
    name: '缺陷',
    iconName: 'iconquexian',
  },
  [eventCodeModal.workTicket]: {
    color: 'rgba(24, 160, 251, 0.8)',
    bg: 'rgba(24, 160, 251, 0.8)',
    key: eventCodeModal.workTicket,
    icon: icon_gzpICON,
    iconName: 'icongongzuopiao',
    name: '工作票',
  },
};

export const MARKER_LABEL_ICON = {
  ...MARKER_INFO_EVENT_LIST,
  [eventCodeModal.limitRun]: {
    color: '#BF5AF2',
    bg: '#BF5AF2',
    key: eventCodeModal.limitRun,
    icon: icon_xdyxICON,
    fIcon: icon_cxdyxICON,
    name: '限功率运行',
    iconName: 'iconxiandianyunhang',
  },
};

export const ALERT_SHOW_ENUM = [
  {
    name: 'alertType',
  },
  {
    name: 'deptName',
    line: true,
  },
  {
    name: 'description',
    line: true,
    ellipsis: true,
  },
  {
    name: 'createTime',
    line: true,
  },
];

export const TOTAL_CODE = {
  StationMonitor: [
    { label: 'rated_P', name: '容量', unitName: 'MW', divisor: 1000, toFixed: 100 },
    { label: 'wind_speed', name: '平均风速', unitName: 'm/s', average: true, toFixed: 100 },
    { label: 'P', name: '总有功', unitName: 'MW', divisor: 1000, toFixed: 100 },
    {
      label: 'Production_day',
      name: '日发电量',
      unitName: '万kWh',
      divisor: 10000,
      toFixed: 10000,
    },
  ],
  CenterMonitor: [
    { label: 'P', name: '总有功功率', unitName: 'MW', divisor: 1000, toFixed: 100 },
    { label: 'Q', name: '总无功功率', unitName: 'MVar', divisor: 1000, toFixed: 100 },
    {
      label: 'Production_day',
      name: '总日发电量',
      unitName: '万kWh',
      divisor: 10000,
      toFixed: 10000,
    },
  ],
};

export const modalInfo = { title: '告警', type: 'realTime' };
