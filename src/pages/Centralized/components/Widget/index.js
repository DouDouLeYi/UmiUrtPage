import NowData from './NowData'; //实时数据
import WorkFollow from './WorkFollow'; //工作跟踪
import ProperMsg from './ProperMsg'; //资产信息
import OpeTarget from './OpeTarget'; //运行指标
import LoadData from './LoadData'; //功率曲线
import StationMes from './StationMes'; //场站信息
import WorkProgress from './WorkProgress'; //工作进度
import { WIDGET_ENUM as WIDGET } from './helper';

export const WIDGET_ENUM = { ...WIDGET };

export const WIDGET_ASSEMBLY = {
  [WIDGET.WIDGET_REAL_TIME]: NowData,
  [WIDGET.WIDGET_WORK_TAIL]: WorkFollow,
  [WIDGET.WIDGET_PROP_MESG]: ProperMsg,
  [WIDGET.WIDGET_OPER_MESG]: OpeTarget,
  [WIDGET.WIDGET_LOAD_FORE]: LoadData,
  [WIDGET.WIDGET_STAT_MESG]: StationMes,
  [WIDGET.WIDGET_WORK_PROGRESS]: WorkProgress,
};
