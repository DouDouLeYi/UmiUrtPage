import { EVENT_CONTROL_ENUM, STATIC_PARAMS, EVENT_ENUM } from '@/pages/Centralized/helper';
import { FAN_STATUS_ENUM } from '@/pages/Centralized/helper';
import icon_status_bg_g from './assets/icon_status_bg_g.jpg';
import icon_gz from './assets/icon_gz.png';
import icon_jx from './assets/icon_jx.png';
import icon_dj from './assets/icon_dj.png';
import icon_xd from './assets/icon_xd.png';
import icon_lx from './assets/icon_lx.jpg';
import icon_fan from './assets/icon_fan.jpg';
import icon_kf from './assets/icon_kf.jpg';
import icon_syz from './assets/icon_syz.jpg';
import icon_gjICON from './assets/icon_gjICON.png';
import icon_gzICON from './assets/icon_gzICON.png';
import icon_qxICON from './assets/icon_qxICON.png';
import icon_gzpICON from './assets/icon_gzpICON.png';
import icon_cxdyxICON from './assets/icon_cxdyxICON.jpg';
import icon_xdyxICON from './assets/icon_xdyxICON.png';

export const REVEAL_DATA = {
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN]: {
    name: '发电运行',
    color: '#30D485',
    tColor: '#759B89',
    url: icon_status_bg_g,
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN,
    num: 0,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN]: {
    name: '非计划停机',
    color: '#FD4F43',
    tColor: '#915854',
    url: icon_gz,
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN,
    num: 0,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN]: {
    name: '计划停机',
    color: '#FF9F0A',
    tColor: '#876B40',
    url: icon_jx,
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN,
    num: 0,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN]: {
    name: '限电停机',
    color: '#BF5AF2',
    tColor: '#7E5991',
    url: icon_xd,
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN,
    num: 0,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY]: {
    name: '待机',
    color: '#18A0FB',
    tColor: '#5D96BC',
    url: icon_lx,
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY,
    num: 0,
  },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS]: {
    name: '通讯中断',
    color: '#9DA0A6',
    tColor: '#878B93',
    url: icon_dj,
    type: FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS,
    num: 0,
  },
};

export const CONTROL_TYPE = {
  G: {
    key: 'G',
    enum: 'equipmentFan',
    keyName: '风机',
  },
  storageRoom: {
    key: 'storageRoom',
    enum: 'equipmentRoom',
    keyName: '库房',
  },
  boosterStationEn: {
    key: 'boosterStationEn',
    enum: 'equipmentBoost',
    keyName: '升压站',
  },
};

export const ICON_LIST = {
  [CONTROL_TYPE.G.key]: icon_fan,
  [CONTROL_TYPE.storageRoom.key]: icon_kf,
  [CONTROL_TYPE.boosterStationEn.key]: icon_syz,
};

export const MARKER_LABEL_ENUM = {
  [`${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_FAULT}`]: `${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_FAULTEN}`,
  [`${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_FAULT}`]: `${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_FAULTEN}`,
  [`${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_ALERT}`]: `${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_WARNEN}`,
  [`${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_ALERT}`]: `${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_WARNEN}`,
  [`${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_DEFECT}`]: `${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_DEFECTEN}`,
  [`${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_DEFECT}`]: `${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_DEFECTEN}`,
  [`${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_WORKTICKET}`]: `${STATIC_PARAMS.STATIC_FAN}${EVENT_ENUM.ENUM_WORKTICKETEN}`,
  [`${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_WORKTICKET}`]: `${STATIC_PARAMS.STATIC_ELECTRIC}${EVENT_ENUM.ENUM_WORKTICKETEN}`,
  [EVENT_ENUM.ENUM_XDYX]: EVENT_ENUM.ENUM_XDYX,
};

export const MARKER_LABEL_ICON = {
  [EVENT_CONTROL_ENUM.fault]: {
    color: '#EB5757',
    key: `${EVENT_ENUM.ENUM_FAULT}`,
    url: icon_gjICON,
    name: '故障',
  },
  [EVENT_CONTROL_ENUM.alert]: {
    color: '#CFAD00',
    key: `${EVENT_ENUM.ENUM_ALERT}`,
    url: icon_gzICON,
    name: '告警',
  },
  [EVENT_CONTROL_ENUM.defect]: {
    color: '#EA786D',
    key: `${EVENT_ENUM.ENUM_DEFECT}`,
    url: icon_qxICON,
    name: '缺陷',
  },
  [EVENT_CONTROL_ENUM.workTicket]: {
    color: 'rgba(24, 160, 251, 0.8)',
    key: `${EVENT_ENUM.ENUM_WORKTICKET}`,
    url: icon_gzpICON,
    name: '工作票',
  },
  [EVENT_ENUM.ENUM_XDYX]: {
    color: '#BF5AF2',
    key: `${EVENT_ENUM.ENUM_XDYX}`,
    colouURL: icon_xdyxICON,
    url: icon_cxdyxICON,
    name: '限功率运行',
  },
};
export const EVENT_MARKER_LABEL_ICON = {
  [EVENT_ENUM.ENUM_FAULT]: {
    color: '#EB5757',
    url: icon_gjICON,
    name: '故障',
    eventIcon: 'iconguzhang',
  },
  [EVENT_ENUM.ENUM_ALERT]: {
    color: '#CFAD00',
    url: icon_gzICON,
    name: '告警',
    eventIcon: 'icongaojing',
  },
  [EVENT_ENUM.ENUM_DEFECT]: {
    color: '#EA786D',
    url: icon_qxICON,
    name: '缺陷',
    eventIcon: 'iconquexian',
  },
  [EVENT_ENUM.ENUM_WORKTICKET]: {
    color: 'rgba(24, 160, 251, 0.8)',
    url: icon_gzpICON,
    name: '工作票',
    eventIcon: 'icongongzuopiao',
  },
  [EVENT_ENUM.ENUM_XDYX]: {
    color: '#BF5AF2',
    url: icon_xdyxICON,
    name: '限功率运行',
    eventIcon: 'iconxiandianyunhang',
  },
};

export const CONTROL_LABEL = {
  DeviceEn: true,
  EventEn: true,
};

export const CLASS_NAME = {
  MARKER_CONTENT_MAX: 'marker_content_max',
  CUSTOM_INFO: 'custom_info',
  MENU_INFO: 'menu_info',
};

export const ISSHOW_MARKERINFO = {
  true: 'true',
  false: 'false',
  default: 'default',
};

export const ISSHOW_MARKERINFO_CLICK = {
  default: 'true',
  true: 'default',
  false: 'true',
};

export const handelSelectData = (data = []) => {
  let TYPE_NAME = {},
    EN_TYPE = {},
    selectIsClick = {};
  data?.length &&
    data?.forEach((item) => {
      if (item?.tagName === 'EventEn') {
        item?.children?.length &&
          item?.children?.forEach((val) => {
            selectIsClick[val?.tagName || ''] = {
              clickStatus: !!val?.clickStatus,
              key: [val?.tagName || ''],
              children: [],
            };
            if (val?.tagName === EVENT_ENUM.ENUM_XDYX) {
              EN_TYPE[val?.tagName || ''] = val?.tagName || '';
            }
            val?.children?.length &&
              val?.children?.forEach((v) => {
                selectIsClick[val?.tagName || ''].children.push({
                  clickStatus: !!v.clickStatus,
                  key: v.tagName,
                });
                EN_TYPE[v?.tagName || ''] = val?.tagName || '';
              });
          });
      }
      if (item?.clickStatus) {
        TYPE_NAME[item.tagName] = {
          key: item.tagName,
        };
      }
    });

  return {
    TYPE_NAME,
    EN_TYPE,
    selectIsClick,
  };
};

export const MQTT_ENUM = {
  MQTT_ENUM_INDEXFANMESSAGE: 'indexFanMessage',
  MQTT_ENUM_STATUS: 'status',
  MQTT_ENUM_EVENT: 'event',
  MQTT_ENUM_EVENTSCHEDULE: 'eventSchedule',
};
