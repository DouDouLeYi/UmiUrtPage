import { isTRDate } from '#/utils/attribute';
import icon_station from '@/assets/img/control/icon_station.png';
import icon_line from '@/assets/img/control/icon_line.png';
import icon_matrix from '@/assets/img/control/icon_matrix.png';
import AMapLoader from '@amap/amap-jsapi-loader';
import moment from 'moment';
// 页面的操作类型枚举
export const OPERATE_ENUM = {
  OPERATE_STATION: 'DeptView', // 场站视图
  OPERATE_DIAGRAM: 'WiringDiagram', // 一次接线图
  OPERATE_FAN_MATRIX: 'DeptFanView', //风机矩阵视图
};

// mqtt返回messageType
export const MQTT_TYPE_ENUM = {
  DIAGRAM: 'wiringDiagram', // 一次接线图视图
  OPERINDEX: 'OperationIndexEn', // 运行指标
  GOperation: 'GOperationIndexEn', // 单个风机内容数据
  LOADLINE: 'LoadForecastEn', // 功率曲线
  WorkTracking: 'WorkTracking',
};

// 设备类型枚举
export const EQUIPMENT_ENUM = {
  EQUIPMENT_FAN: 'equipmentFan', // 风机
  EQUIPMENT_BOOST: 'equipmentBoost', // 升压站
  EQUIPMENT_ROOM: 'equipmentRoom', // 库房
};

// 设备类型名称枚举
export const EQUIPMENT_NAME_ENUM = {
  [EQUIPMENT_ENUM.EQUIPMENT_FAN]: '风机', // 风机
  [EQUIPMENT_ENUM.EQUIPMENT_BOOST]: '升压站', // 升压站
  [EQUIPMENT_ENUM.EQUIPMENT_ROOM]: '库房', // 库房
};

export const FAN_STATUS_ENUM = {
  FAN_STATUS_ENUM_RUN: 'run',
  FAN_STATUS_ENUM_PLAN_SHUT_DOWN: 'planShutdown',
  FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN: 'wrongPlanShutdown',
  FAN_STATUS_ENUM_STANDBY: 'standby',
  FAN_STATUS_ENUM_COMLOSS: 'comloss',
  FAN_STATUS_ENUM_LIMIT_SHUTDOWN: 'limitShutdown',
};

// 设备状态类型枚举
export const STATUS_ENUM = {
  STATUS_RUNNING: 'statusRunning', // 运行状态
};
export const REVEAL_STATUS = {
  0: '通讯中断',
  1: '启动',
  2: '待机',
  3: '故障',
  4: '正常停机',
  5: '维护',
  6: '并网',
  7: '手动停机',
  8: '运行',
};

export const WINDTYPE = {
  ASSETID: 'serialNumber',
  ASSETNUM: 'name',
  ASSETMARK: 'mobelNumber',
  OUTNUM: 'outNumber',
  DATE: 'date',
  OUTDATE: 'outdate',
  VENDER: 'vender',
};

export const WINDVAL = {
  ASSETID: '资产编号',
  ASSETNUM: '资产名称',
  ASSETMARK: '型号',
  OUTNUM: '出厂编号',
  DATE: '安装日期',
  OUTDATE: '出质保日期',
  VENDER: '出质厂家',
};

/**
 * 事件类型
 */
export const EVENT_ENUM = {
  ENUM_FAULT: 'fault',
  ENUM_ALERT: 'alert',
  ENUM_DEFECT: 'defect',
  ENUM_WORKTICKET: 'workTicket',
  ENUM_FAULTEN: 'FaultEn',
  ENUM_WARNEN: 'WarnEn',
  ENUM_DEFECTEN: 'DefectEn',
  ENUM_WORKTICKETEN: 'WorkTicketEn',
  ENUM_XDYX: 'limitRun',
};

/**
 * 控制台事件类型：异常信息列表事件类型
 * @type {{FaultEn: string, DefectEn: string, WorkTicketEn: string, WarnEn: string}}
 */
export const CONTROL_EVENT_ENUM = {
  [EVENT_ENUM.ENUM_FAULTEN]: EVENT_ENUM.ENUM_FAULT,
  [EVENT_ENUM.ENUM_WARNEN]: EVENT_ENUM.ENUM_ALERT,
  [EVENT_ENUM.ENUM_DEFECTEN]: EVENT_ENUM.ENUM_DEFECT,
  [EVENT_ENUM.ENUM_WORKTICKETEN]: EVENT_ENUM.ENUM_WORKTICKET,
  [EVENT_ENUM.ENUM_XDYX]: EVENT_ENUM.ENUM_XDYX,
};

/**
 * 异常信息列表事件类型：控制台事件类型
 * @type {{workTicket: string, defect: string, alert: string, fault: string}}
 */
export const EVENT_CONTROL_ENUM = {
  [EVENT_ENUM.ENUM_FAULT]: EVENT_ENUM.ENUM_FAULTEN,
  [EVENT_ENUM.ENUM_ALERT]: EVENT_ENUM.ENUM_WARNEN,
  [EVENT_ENUM.ENUM_DEFECT]: EVENT_ENUM.ENUM_DEFECTEN,
  [EVENT_ENUM.ENUM_WORKTICKET]: EVENT_ENUM.ENUM_WORKTICKETEN,
  [EVENT_ENUM.ENUM_XDYX]: EVENT_ENUM.ENUM_XDYX,
};

/**
 * 控制台异常信息字段
 * @type {{FaultEn: string, DefectEn: string, WorkTicketEn: string, WarnEn: string}}
 */
export const CONTROL_ENUM = {
  [EVENT_ENUM.ENUM_FAULTEN]: EVENT_ENUM.ENUM_FAULTEN,
  [EVENT_ENUM.ENUM_WARNEN]: EVENT_ENUM.ENUM_WARNEN,
  [EVENT_ENUM.ENUM_DEFECTEN]: EVENT_ENUM.ENUM_DEFECTEN,
  [EVENT_ENUM.ENUM_WORKTICKETEN]: EVENT_ENUM.ENUM_WORKTICKETEN,
  [EVENT_ENUM.ENUM_XDYX]: EVENT_ENUM.ENUM_XDYX,
};

/**
 * 异常信息列表字段
 * @type {{FaultEn: string, DefectEn: string, WorkTicketEn: string, WarnEn: string}}
 */
export const AIRFORCE_ENUM = {
  [EVENT_ENUM.ENUM_FAULT]: EVENT_ENUM.ENUM_FAULT,
  [EVENT_ENUM.ENUM_ALERT]: EVENT_ENUM.ENUM_ALERT,
  [EVENT_ENUM.ENUM_DEFECT]: EVENT_ENUM.ENUM_DEFECT,
  [EVENT_ENUM.ENUM_WORKTICKET]: EVENT_ENUM.ENUM_WORKTICKET,
  [EVENT_ENUM.ENUM_XDYX]: EVENT_ENUM.ENUM_XDYX,
};

/**
 *静态参数
 */
export const STATIC_PARAMS = {
  STATIC_SELECT: 'select',
  STATIC_SCROL: 'scroll',
  STATIC_ALL: 'all',
  STATIC_NOTELIMINATED: 'notEliminated',
  STATIC_ELIMINATE: 'eliminate',
  STATIC_TABS: 'tabs',
  STATIC_SHEBEI: 'SheBei',
  STATIC_G: 'G',
  STATIC_LIMITRUN: 'limitRun',
  STATIC_E: 'E',
  STATIC_FAN: 'Fan',
  STATIC_ELECTRIC: 'Electric',
  STATIC_GENERATE: 'generate',
  STATIC_SUBSTATION: 'substation',
  STATIC_GENERATES: ['G'],
  STATIC_SUBSTATIONs: ['boosterStationEn'],
};

export const ICON_NAME_LIST = ['screen', 'boost', 'shrink', 'pickup'];

export const handelArrToObj = ([...data], key, isarray = false) => {
  let obj = {};
  if (isarray) {
    data.forEach((item) => {
      if (!obj[item[key]]) {
        obj[item[key]] = [];
      }
      obj[item[key]].push(item);
    });
  } else {
    data.forEach((item) => {
      obj[item[key]] = item;
    });
  }

  return obj;
};

export const SWITCH_VIEW_IMG = {
  [OPERATE_ENUM.OPERATE_STATION]: icon_station,
  [OPERATE_ENUM.OPERATE_DIAGRAM]: icon_line,
  [OPERATE_ENUM.OPERATE_FAN_MATRIX]: icon_matrix,
};

export const SWITCH_VIEW_NAME = {
  [OPERATE_ENUM.OPERATE_STATION]: '场站视图',
  [OPERATE_ENUM.OPERATE_DIAGRAM]: '一次接线图',
  [OPERATE_ENUM.OPERATE_FAN_MATRIX]: '风机矩阵',
};
export const isEmptyString = (val, showDecimals = false) => {
  let result = '';
  if (showDecimals) {
    result = val.objectType == 'DATE' && val.val ? Number(val.val) : val.val ?? val.value ?? null;
  } else {
    result =
      val.objectType == 'DATE' && val.val
        ? Number(val.val)
        : val.val || val.val == '' || val.val == null
        ? val.val
        : val.value;
  }
  result = isTRDate(result) && result ? moment(result).format('YYYY.MM.DD') : result;
  return result === '' || result === null ? '--' : result;
};

export const removeResizeWindowFn = () => {
  window.removeEventListener('optimizedResize');
};

class homePageData {
  constructor() {
    this.AirForceList = {};
    this.FanList = {};
  }

  _onChangeData(obj = {}) {
    this.AirForceList = {};
    this.FanList = {};
    (Object.keys(obj?.AirForceList || {}) || []).map((_s) => {
      const _slide = obj?.AirForceList[_s] || {};
      if (_slide?.type === 'G') {
        this.FanList[_slide?.assetNum] = { ...(_slide || {}) };
      }
    });
    this.AirForceList = obj?.AirForceList || {};
  }

  _clearChangeData(dataKey = '', val = '') {
    this[dataKey] = val;
  }
}
export const shpd = new homePageData();

export let env = CLIENT_ENV === 'dev' ? 'test' : CLIENT_ENV;

export const AMapLoad = (callBack) => {
  AMapLoader.load({
    key: 'c8a77cda2c061e352c9b9cf1d38165af', // 申请好的Web端开发者Key，首次调用 load 时必填
    version: '1.4.15', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
    plugins: ['AMap.MarkerClusterer'], // 需要使用的的插件列表，如比例尺'AMap.Scale'等
    AMapUI: {
      // 是否加载 AMapUI，缺省不加载
      version: '1.1', // AMapUI 缺省 1.1
      plugins: ['overlay/SimpleMarker'], // 需要加载的 AMapUI ui插件
    },
    Loca: {
      // 是否加载 Loca， 缺省不加载
      version: '1.3.2', // Loca 版本，缺省 1.3.2
    },
  })
    .then((AMap) => {
      callBack && callBack(AMap);
    })
    .catch(() => {
      // console.error(e);  //加载错误提示
    });
};

export const MQTT_TIMERS = 1000;
