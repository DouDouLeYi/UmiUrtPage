import OperatingIndex from './OperatingIndex'; //运行指标
import PowerCurve from './PowerCurve'; //功率曲线
import WorkProgress from './WorkProgress'; //工作进度
import RealTimeData from './RealTimeData'; //实时数据
import WorkFollow from './WorkFollow'; //工作跟踪
import PropertyMessage from './PropertyMessage'; //资产信息

export const WIDGET_ENUM = {
  WIDGET_OPER_MESG: 'deptOperationIndex', // 运行指标
  WIDGET_LOAD_FORE: 'loadCure', // 功率曲线
  WIDGET_WORK_PROGRESS: 'workProgress', // 工作进度
  WIDGET_REAL_TIME: 'realTime', // 实时数据
  WIDGET_WORK_FOLLOW: 'workTail', // 工作跟踪
  WIDGET_PROP_MESG: 'properMsg', // 资产信息
};

//右边侧边栏标题
export const TITLE_ENUM = {
  [WIDGET_ENUM.WIDGET_OPER_MESG]: { name: '运行指标' },
  [WIDGET_ENUM.WIDGET_LOAD_FORE]: { name: '功率曲线' },
  [WIDGET_ENUM.WIDGET_WORK_PROGRESS]: { name: '工作进度' },
  [WIDGET_ENUM.WIDGET_REAL_TIME]: { name: '实时数据' },
  [WIDGET_ENUM.WIDGET_WORK_FOLLOW]: { name: '工作跟踪' },
  [WIDGET_ENUM.WIDGET_PROP_MESG]: { name: '资产信息' },
};

export const WIDGET_SIDE = {
  [WIDGET_ENUM.WIDGET_OPER_MESG]: OperatingIndex,
  [WIDGET_ENUM.WIDGET_LOAD_FORE]: PowerCurve,
  [WIDGET_ENUM.WIDGET_WORK_PROGRESS]: WorkProgress,
  [WIDGET_ENUM.WIDGET_REAL_TIME]: RealTimeData,
  [WIDGET_ENUM.WIDGET_WORK_FOLLOW]: WorkFollow,
  [WIDGET_ENUM.WIDGET_PROP_MESG]: PropertyMessage,
};

export const OPTION_ENUM = {
  ENUM_PHOTOVOLTAIC: 'photovoltaic', //初始化场站的右侧边栏
  ENUM_EQUIPMENT: 'equipment', //单个设备的右侧边栏
};

// 侧边栏展示枚举
export const OPTION_LIST = {
  [OPTION_ENUM.ENUM_PHOTOVOLTAIC]: [
    { type: WIDGET_ENUM.WIDGET_OPER_MESG },
    { type: WIDGET_ENUM.WIDGET_LOAD_FORE },
    { type: WIDGET_ENUM.WIDGET_WORK_PROGRESS },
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
