import OperatingIndex from './OperatingIndex'; //运行指标
import PowerCurve from './PowerCurve'; //充放电功率
import ItemInformation from './ItemInformation'; //项目信息
import RealTimeData from './RealTimeData'; //实时数据
import WorkFollow from './WorkFollow'; //故障告警提醒
import PropertyMessage from './PropertyMessage'; //资产信息

export const WIDGET_ENUM = {
  WIDGET_DEPT_OPERATION_INDEX: 'deptOperationIndex', // 运行指标
  WIDGET_POWER_CURVE: 'powerCurve', // 充放电功率
  WIDGET_ITEM_INFORMATION: 'itemInformation', // 项目信息
  WIDGET_REAL_TIME: 'realTime', // 实时数据
  WIDGET_WORK_FOLLOW: 'workFollow', // 故障告警提醒
  WIDGET_PROP_MESG: 'properMsg', // 资产信息
};

//右边侧边栏标题
export const TITLE_ENUM = {
  [WIDGET_ENUM.WIDGET_DEPT_OPERATION_INDEX]: { name: '运行指标' },
  [WIDGET_ENUM.WIDGET_POWER_CURVE]: { name: '充放电功率' },
  [WIDGET_ENUM.WIDGET_ITEM_INFORMATION]: { name: '项目信息' },
  [WIDGET_ENUM.WIDGET_REAL_TIME]: { name: '实时数据' },
  [WIDGET_ENUM.WIDGET_WORK_FOLLOW]: { name: '故障告警提醒' },
  [WIDGET_ENUM.WIDGET_PROP_MESG]: { name: '资产信息' },
};

export const WIDGET_SIDE = {
  [WIDGET_ENUM.WIDGET_DEPT_OPERATION_INDEX]: OperatingIndex,
  [WIDGET_ENUM.WIDGET_POWER_CURVE]: PowerCurve,
  [WIDGET_ENUM.WIDGET_ITEM_INFORMATION]: ItemInformation,
  [WIDGET_ENUM.WIDGET_REAL_TIME]: RealTimeData,
  [WIDGET_ENUM.WIDGET_WORK_FOLLOW]: WorkFollow,
  [WIDGET_ENUM.WIDGET_PROP_MESG]: PropertyMessage,
};

export const OPTION_ENUM = {
  ENUM_ENERGY: 'energy', //初始化场站的右侧边栏
  ENUM_EQUIPMENT: 'equipment', //单个设备的右侧边栏
};

// 侧边栏展示枚举
export const OPTION_LIST = {
  [OPTION_ENUM.ENUM_ENERGY]: [
    { type: WIDGET_ENUM.WIDGET_DEPT_OPERATION_INDEX },
    { type: WIDGET_ENUM.WIDGET_POWER_CURVE },
    { type: WIDGET_ENUM.WIDGET_ITEM_INFORMATION },
  ],
  [OPTION_ENUM.ENUM_EQUIPMENT]: [
    { type: WIDGET_ENUM.WIDGET_REAL_TIME },
    { type: WIDGET_ENUM.WIDGET_WORK_FOLLOW },
    { type: WIDGET_ENUM.WIDGET_PROP_MESG },
  ],
};

//工作跟踪侧边栏等级枚举
export const GRADE_ENUM = {
  SLIGHT: { text: '轻微', style: 'slight' },
  GENERAL: { text: '一般', style: 'common' },
  SERIOUS: { text: '严重', style: 'severity' },
};
