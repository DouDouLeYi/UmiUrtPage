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
import icon_cxdyxICON from '@/pages/CentralizedControl/assets/icon_cxdyxICON.jpg';

export const ThemeContext = React.createContext(null);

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

  radio: 'radio',
  checkbox: 'checkbox',
  all: 'all',
  asset: 'asset',
  state: 'state',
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

// menuCode页面 TODO
// export const menuCodePageModal = {
//   [DEPT_CODE_ENUM.StationMonitor]: StationMonitor,
//   [DEPT_CODE_ENUM.CenterMonitor]: CenterMonitor,
//   [DEPT_CODE_ENUM.EnergyStorageDeviceMonitoring]: EnergyStorage,
// };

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
    style: {
      width: '50%',
    },
    Com: StationMonitor,
  },
  [DEPT_CODE_ENUM.CenterMonitor]: {
    // 光伏
    style: {
      width: '50%',
    },
    Com: CenterMonitor,
  },
  [DEPT_CODE_ENUM.asset]: {
    // 设备
    style: {
      width: '50%',
    },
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
// 设备类型 TODO
export const assetCodeModal = {
  [DEPT_CODE_ENUM.G0001]: {
    key: DEPT_CODE_ENUM.G0001,
    keyName: '风机',
    icon: icon_fan,
  },
  storageRoom: {
    key: 'storageRoom',
    enum: 'equipmentRoom',
    keyName: '库房',
    icon: icon_kf,
  },
  boosterStationEn: {
    key: 'boosterStationEn',
    enum: 'equipmentBoost',
    keyName: '升压站',
    icon: icon_syz,
  },
};

// 设备运行状态
export const FAN_STATUS_ENUM = {
  FAN_STATUS_ENUM_RUN: 'run',
  FAN_STATUS_ENUM_PLAN_SHUT_DOWN: 'planShutdown',
  FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN: 'wrongPlanShutdown',
  FAN_STATUS_ENUM_STANDBY: 'standby',
  FAN_STATUS_ENUM_COMLOSS: 'comloss',
  FAN_STATUS_ENUM_LIMIT_SHUTDOWN: 'limitShutdown',
};
export const REVEAL_DATA = {
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN]: {
    color: '#30D485',
    tColor: '#759B89',
    url: icon_status_bg_g,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN]: {
    color: '#FD4F43',
    tColor: '#915854',
    url: icon_gz,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN]: {
    color: '#FF9F0A',
    tColor: '#876B40',
    url: icon_jx,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN]: {
    color: '#BF5AF2',
    tColor: '#7E5991',
    url: icon_xd,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY]: {
    color: '#18A0FB',
    tColor: '#5D96BC',
    url: icon_lx,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS]: {
    color: '#9DA0A6',
    tColor: '#878B93',
    url: icon_dj,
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

export const MARKER_LABEL_ICON = {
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
    eventIcon: 'icongaojing',
  },
  [eventCodeModal.defect]: {
    color: '#EA786D',
    bg: '#EA786D',
    key: eventCodeModal.defect,
    icon: icon_qxICON,
    name: '缺陷',
    eventIcon: 'iconquexian',
  },
  [eventCodeModal.workTicket]: {
    color: 'rgba(24, 160, 251, 0.8)',
    bg: 'rgba(24, 160, 251, 0.8)',
    key: eventCodeModal.workTicket,
    icon: icon_gzpICON,
    eventIcon: 'icongongzuopiao',
    name: '工作票',
  },
  [eventCodeModal.limitRun]: {
    color: '#BF5AF2',
    bg: '#BF5AF2',
    key: eventCodeModal.limitRun,
    icon: icon_cxdyxICON,
    name: '限功率运行',
    eventIcon: 'iconxiandianyunhang',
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

export const modalInfo = { title: '告警', type: 'realTime' };
