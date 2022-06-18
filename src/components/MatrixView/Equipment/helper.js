import { EQUIPMENT_STATUS_ENUM, EQUIPMENT_STATUS_INFO } from '@/pages/helper';
import styles from './index.less';

// 设备不同的状态的外观
export const STATUS_ENUM = {
  [EQUIPMENT_STATUS_ENUM.ENUM_RUN]: {
    className: '',
    border: false,
    leftBorder: true,
    leftColor: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_RUN].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_STANDBY]: {
    className: '',
    border: false,
    leftBorder: true,
    leftColor: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_STANDBY].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_LIMITPOWER]: {
    className: '',
    border: false,
    leftBorder: true,
    leftColor: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_LIMITPOWER].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATENORMAL]: {
    className: '',
    border: false,
    leftBorder: true,
    leftColor: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATENORMAL].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEGOOD]: {
    className: '',
    border: false,
    leftBorder: true,
    leftColor: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEGOOD].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_NORMAL]: {
    className: '',
    border: false,
    leftBorder: true,
    leftColor: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_NORMAL].statusColor,
  },

  [EQUIPMENT_STATUS_ENUM.ENUM_SHUTDOWN]: {
    className: '',
    border: false,
    leftBorder: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_SHUTDOWN].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_ZEROCURRENT]: {
    className: styles.faultAni,
    border: false,
    leftBorder: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_ZEROCURRENT].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DATAEXCEPTION]: {
    className: styles.faultAni,
    border: false,
    leftBorder: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_DATAEXCEPTION].statusColor,
  },

  [EQUIPMENT_STATUS_ENUM.ENUM_ALERT]: {
    className: '',
    border: true,
    leftBorder: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_ALERT].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_FAULT]: {
    className: styles.faultAni,
    border: true,
    leftBorder: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_FAULT].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEABNORMAL]: {
    className: '',
    border: true,
    leftBorder: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEABNORMAL].statusColor,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEBAD]: {
    className: '',
    border: true,
    leftBorder: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEBAD].statusColor,
  },

  [EQUIPMENT_STATUS_ENUM.ENUM_COMLOSS]: {
    className: '',
    bg: true,
    leftBorder: false,
    border: false,
    color: EQUIPMENT_STATUS_INFO[EQUIPMENT_STATUS_ENUM.ENUM_COMLOSS].statusColor,
  },
};

export const EQUIMENT_ENUM_IMG = {
  ALL_IN_ONE: {
    src: require('@/assets/img/control/energy_icon_ytj.png'),
    style: {
      width: '45px',
      height: '41px',
    },
    name: '一体机',
  },
  BATTERY_SYSTEM: {
    src: require('@/assets/img/control/energy_icon_dc.png'),
    style: {
      width: '34px',
      height: '43px',
    },
    name: '电池',
  },
  BOX_CHANGE: {
    src: require('@/assets/img/control/energy_icon_xb.png'),
    style: {
      width: '38px',
      height: '41px',
    },
    name: '箱变',
  },
  PCS: {
    src: require('@/assets/img/control/energy_icon_pcs.png'),
    style: {
      width: '32px',
      height: '46px',
    },
    name: 'PCS',
  },
};

export const ELECTRIX_ENUM = {
  charge: {
    color: '#30D485',
  },
  discharge: {
    color: '#FA752B',
  },
};
