export const MQTT_ENUM = {
  ENUM_MAIN_HEADER_ALERT: {
    key: 'alertMessage',
    value: '/chuneng/alertMessage',
    side: 'web',
    mqttType: 'energy',
  }, // 告警信息
  ENUM_MAIN_STATUS_COUNT: {
    key: 'deviceStatusCount',
    value: '/chuneng/deviceStatusCount',
    side: 'web',
    mqttType: 'energy',
  }, // 设备集合状态
  ENUM_MAIN_DEPT_NUM: {
    key: 'deptMessage',
    value: '/chuneng/deptMessage',
    side: 'web',
    mqttType: 'energy',
  }, // 场站总有功、总无功......
  ENUM_MAIN_ASSET_INFO: {
    key: 'assetMessage',
    value: '/chuneng/assetMessage',
    side: 'web',
    mqttType: 'energy',
  }, // 设备信息
  ENUM_MAIN_OPERATIONAL: {
    key: 'OperationalIndicatorsCode',
    value: '/chuneng/OperationalIndicatorsCode',
    side: 'web',
    mqttType: 'energy',
  }, // 运行指标
  ENUM_MAIN_POWERCURVE_LINE: {
    key: 'powerCurve',
    value: '/chuneng/powerCurve',
    side: 'web',
    mqttType: 'energy',
  }, // 充放电功率曲线
  ENUM_MAIN_POWERCURVE_TITLE: {
    key: 'loadCure',
    value: '/chuneng/loadCure',
    side: 'web',
    mqttType: 'energy',
  }, // 充放电功率标签
  ENUM_MAIN_ASSETPOWERCURVE: {
    key: 'assetPowerCurve', // loadCurve
    value: '/chuneng/assetPowerCurve',
    side: 'web',
    mqttType: 'energy',
  }, // 二级页面曲线图
};

export const EQUIPMENT_ENUM = {
  box_change: 'BOX_CHANGE', //箱变
  pcs: 'PCS', //PCS
  battery_system: 'BATTERY_SYSTEM', //电池系统
  all_in_one: 'ALL_IN_ONE', //一体机
  all_in_one_ac: 'ALL_IN_ONE_AC', // 一体机空调
  all_in_one_pcs: 'ALL_IN_ONE_PCS', //一体机pcs
};

export const THIRD_CLASS = {
  fire: 'E0911', //  消防  E0911
  RTU: 'E0831', //  RTU  E0831
  air_conditioner: 'E1322', //空调系统  E1322
  all_in_one: 'E1311', //一体机  E1311
  PCS: 'E1321', //PCS   E1321
  battery_system: 'E1331', //电池系统  E1331
  all_in_one_battery_1: 'E1341', //一体机电池1   E1341
};

//电芯设备枚举
export const BATTERIES_ENUM = {
  // VOLTAGE: { code: 'voltage', text: '电压(v)' },
  // SOC: { code: 'soc', text: 'SOC' },
  // SOH: { code: 'soh', text: 'SOH' },
  // TEMPERATURE: { code: 'temperature', text: '温度' },
  VOLTAGE: { code: 'one_voltage_inform', text: '电压(v)' },
  SOC: { code: 'one_battary_SOC', text: 'SOC' },
  SOH: { code: 'one_battary_SOH', text: 'SOH' },
  TEMPERATURE: { code: 'one_temp_inform', text: '温度' },
};

//电芯设备状态
export const BATTERIES_STATUS_ENUM = {
  run: { color: '#30D485', text: '正常' },
  fault: { color: '#FD4F43', text: '异常' },
};

//箱变的断路器状态
export const BREAKER_STATUS_ENUM = {
  comloss: '#9DA0A6', //停机
  run: '#30D485', //正常
  fault: '#FD4F43', //不正常
};
