export const MQTT_ENUM = {
  ENUM_MAIN_HEADER_ALERT: { key: 'Alert', value: '/pvControl/alertMessage', side: 'web' },
  ENUM_MAIN_STATUS_COUNT: {
    key: 'StatusCount',
    value: '/pvControl/deviceStatusCount',
    side: 'web',
  },
  ENUM_MAIN_DEPT_NUM: { key: 'DeptNum', value: '/pvControl/deptMessage', side: 'web' },
  ENUM_MAIN_DEPT_MESSAGE: { key: 'DeptMessage', value: '/pvControl/deviceMessage', side: 'web' }, //实时数据
  ENUM_MAIN_OPERATING_INDEX: {
    key: 'OperatingIndex',
    value: '/pvControl/operationIndex',
    side: 'web',
  }, //运行指标
  ENUM_MAIN_POWERCURVE_LINE: { key: 'PowerCurveLine', value: '/pvControl/powerCurve', side: 'web' }, //功率曲线的曲线
  ENUM_MAIN_POWERCURVE_TITLE: { key: 'PowerCurveTitle', value: '/pvControl/lodCure', side: 'web' }, //功率曲线的标题
};

export const EQUIPMENT_ENUM = {
  box_change: 'BOX_CHANGE', //箱变
  pcs: 'PCS', //PCS
  battery_system: 'BATTERY_SYSTEM', //电池系统
  all_in_one: 'ALL_IN_ONE', //一体机
  all_in_one_ac: 'ALL_IN_ONE_AC', // 一体机空调
  all_in_one_pcs: 'ALL_IN_ONE_PCS', //一体机pcs
};

//电芯设备枚举
export const BATTERIES_ENUM = {
  VOLTAGESSS: { code: 'voltagesss', text: '电压(v)' },
  SOC: { code: 'soc', text: 'SOC' },
  SOH: { code: 'soh', text: 'SOH' },
  TEMPTURE: { code: 'tempture', text: '温度' },
};

//电芯设备状态
export const BATTERIES_STATUS_ENUM = {
  normal: { color: '#30D485', text: '正常' },
  unnormal: { color: '#FD4F43', text: '异常' },
};

//箱变的断路器状态
export const BREAKER_STATUS_ENUM = {
  comloss: '#9DA0A6', //停机
  run: '#FD4F43', //正常
  fault: '#30D485', //不正常
};
