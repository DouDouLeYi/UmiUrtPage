import { ImageRes } from '@/assets/img/PVDataControl';
import OperaHistory from '@/pages/PVDataControl/SecondPage/OperaHistory';
import Modal from '@/pages/PVDataControl/SecondPage/Modal';

export const MQTTCONFIG = {
  dev: 'wss://aiot.gw-greenenergy.com:8083' || 'wss://mqtt-dev.gw-greenenergy.com:8083',
  test: 'wss://aiot.gw-greenenergy.com:8083' || 'wss://mqtt-test.gw-greenenergy.com:8083',
  pre: 'wss://aiot.gw-greenenergy.com:8083' || 'wss://mqtt-pre.gw-greenenergy.com:8083',
  release: 'wss://aiot.gw-greenenergy.com:8083' || 'wss://mqtt.gw-greenenergy.com:8083',
};

export const MENUCODE_ENUM = {
  WindControl: '风机',
  InverterControl: '逆变器',
  BoosterStationControl: '升压站',
  OPENING: '分闸',
  CLOSING: '合闸',
};
export const PANEL_FOOTER_BTN_COM_ENUM = {
  Restoration: {
    code: 'Restoration',
    IssueCode: 'RESET',
    Com: Modal,
    backgroundC: 'rgba(22, 26, 29, 0.5)',
    isHeader: 0,
    backdropFilterC: 'blur(0px)',
  },
  Stop: {
    code: 'Stop',
    IssueCode: 'STOP',
    Com: Modal,
    backgroundC: 'rgba(22, 26, 29, 0.5)',
    isHeader: 0,
    backdropFilterC: 'blur(0px)',
  },
  Start: {
    code: 'Start',
    IssueCode: 'START',
    Com: Modal,
    backgroundC: 'rgba(22, 26, 29, 0.5)',
    isHeader: 0,
    backdropFilterC: 'blur(0px)',
  },
  Astrict: {
    code: 'Astrict',
    IssueCode: 'LIMIT_POWER_RUN',
    Com: Modal,
    backgroundC: 'rgba(22, 26, 29, 0.5)',
    isHeader: 0,
    backdropFilterC: 'blur(0px)',
  },
  OPENING: {
    code: 'OPENING',
    IssueCode: 'OPENING',
    Com: Modal,
    backgroundC: 'rgba(22, 26, 29, 0.5)',
    isHeader: 0,
    backdropFilterC: 'blur(0px)',
  },
  CLOSING: {
    code: 'CLOSING',
    IssueCode: 'CLOSING',
    Com: Modal,
    backgroundC: 'rgba(22, 26, 29, 0.5)',
    isHeader: 0,
    backdropFilterC: 'blur(0px)',
  },
  history: {
    code: 'history',
    Com: OperaHistory,
    backgroundC: 'rgba(22, 26, 29, 0.8)',
    backdropFilterC: 'blur(10px)',
  },
};

// 基础配置
export const menuCodeConfigModal = {
  WindControl: {
    id: 'WindControl',
    btnPrefix: 'Wind',
    rightTit: '风机列表',
    isFooterButton: true, // 底部是否有button
    leftWidth: '487px',
    filterSidebar: {
      // 左侧
      isCheck: true, // 筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
      isLimitCheckCount: true, // 是否限制选择数量
    },
    operaHistoryIcon: ImageRes.operaHistory2, // 操作历史icon
    data: {
      title: '风机控制',
      array: [
        {
          type: 'tree',
          showCollapsed: true,
          sourceTag: 'deviceFilter',
        },
      ],
    },
    buttonRightList: [
      {
        title: '复位',
        ...PANEL_FOOTER_BTN_COM_ENUM.Restoration,
      },
      {
        title: '启动',
        ...PANEL_FOOTER_BTN_COM_ENUM.Start,
      },
      {
        title: '停机',
        ...PANEL_FOOTER_BTN_COM_ENUM.Stop,
      },
      {
        title: '限功率运行',
        ...PANEL_FOOTER_BTN_COM_ENUM.Astrict,
      },
    ], // 右侧button
  },
  InverterControl: {
    id: 'InverterControl',
    btnPrefix: 'Inverter',
    rightTit: '逆变器列表',
    isFooterButton: true,
    leftWidth: '487px',
    filterSidebar: {
      isCheck: true, // 左侧筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
      isLimitCheckCount: true, // 是否限制选择数量
    },
    data: {
      title: '逆变器控制',
      array: [
        {
          type: 'tree',
          showCollapsed: true,
          sourceTag: 'deviceFilter',
        },
      ],
    },
    operaHistoryIcon: ImageRes.operaHistory2,
    buttonRightList: [
      {
        title: '启动',
        ...PANEL_FOOTER_BTN_COM_ENUM.Start,
      },
      {
        title: '停机',
        ...PANEL_FOOTER_BTN_COM_ENUM.Stop,
      },
    ],
  },
  BoosterStationControl: {
    id: 'BoosterStationControl',
    rightTit: '一次接线图',
    isFooterButton: false,
    leftWidth: '366px',
    filterSidebar: {
      isCheck: false, // 左侧筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
      isFooter: true, // 是否保留底部
      isLastCheck: true, // 最后一个子集是否使用复选框
      isLimitCheckCount: true, // 是否限制选择数量
    },
    data: {
      title: '升压站控制',
      array: [
        {
          type: 'tree',
          showCollapsed: true,
          sourceTag: 'deviceFilter',
        },
      ],
    },
    operaHistoryIcon: ImageRes.operaHistory2,
    buttonRightList: [],
  },
};
