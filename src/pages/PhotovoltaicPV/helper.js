export const getDecimals = (value, num) => {
  //保留几位小数
  return Math.floor(value * num) / num;
};

export const isEmpty = val => {
  //为空展示
  return val === '' || val == null ? '--' : val;
};

// 计时
export const TIMERS = 1000;

export const OPERATE_ENUM = {
  OPERATE_PHOTOVOLTAIC: 'photovoltaic', //光伏
};

import icon_station from '@/assets/img/control/icon_station.png';

// tab视图img
export const OPERATE_VIEW_IMG = {
  [OPERATE_ENUM.OPERATE_PHOTOVOLTAIC]: icon_station,
};

// tab视图名称
export const OPERATE_VIEW_NAME = {
  [OPERATE_ENUM.OPERATE_PHOTOVOLTAIC]: '光伏',
};

export const MQTT_ENUM = {
  ENUM_MAIN_HEADER_ALERT: {
    key: 'Alert',
    value: '/pvControl/alertMessage/#',
    side: 'web',
    mqttType: 'photovoltaic',
  }, // 告警
  ENUM_MAIN_STATUS_COUNT: {
    key: 'StatusCount',
    value: '/pvControl/deviceStatusCount/#',
    side: 'web',
    mqttType: 'photovoltaic',
  }, // 状态
  ENUM_MAIN_DEPT_NUM: {
    key: 'DeptNum',
    value: '/pvControl/deptMessage/#',
    side: 'web',
    mqttType: 'photovoltaic',
  }, // 矩阵
  ENUM_MAIN_DEPT_MESSAGE: {
    key: 'DeptMessage',
    value: '/pvControl/deviceMessage/#',
    wildcard: '/pvControl/deviceMessage',
    side: 'web',
    mqttType: 'photovoltaic',
  }, //实时数据
  ENUM_MAIN_OPERATING_INDEX: {
    key: 'OperatingIndex',
    value: '/pvControl/operationIndex/#',
    side: 'web',
    mqttType: 'photovoltaic',
  }, //运行指标
  ENUM_MAIN_POWERCURVE_LINE: {
    key: 'PowerCurveLine',
    value: '/pvControl/powerCurve/#',
    side: 'web',
    mqttType: 'photovoltaic',
  }, //功率曲线的曲线
  ENUM_MAIN_POWERCURVE_TITLE: {
    key: 'PowerCurveTitle',
    value: '/pvControl/lodCure/#',
    side: 'web',
    mqttType: 'photovoltaic',
  }, //功率曲线的标题
};
