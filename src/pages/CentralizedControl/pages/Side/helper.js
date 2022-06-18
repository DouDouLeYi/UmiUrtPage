import SideYxzb from './SideYxzb'; //运行指标
import SideGlqx from './SideGlqx'; //功率曲线
import SideCzxx from './SideCzxx'; //场站信息
import SideGzjd from './SideGzjd'; //工作进度
import SideSssj from './SideSssj'; //实时数据
import SideGzgz from './SideGzgz'; //工作跟踪
import SideZcxx from './SideZcxx'; //资产信息

export const projectTypeCodeModal = {
  风电: 'fd',
  光伏: 'gf',
  储能: 'cn',
};

// 枚举
export const SIDE_CODE_ENUM = {
  ENUM_SIDE_YXZB: 'yxzb', // 运行指标
  ENUM_SIDE_GLQX: 'glqx', // 功率曲线
  ENUM_SIDE_CZXX: 'czxx', // 场站信息
  ENUM_SIDE_GZJD: 'gzjd', // 工作进度
  ENUM_SIDE_SSSJ: 'sssj', // 实时数据
  ENUM_SIDE_GZGZ: 'gzgz', // 工作跟踪
  ENUM_SIDE_ZCXX: 'zcxx', // 资产信息
};

export const sideModularCodeModal = {
  yi: {
    [SIDE_CODE_ENUM.ENUM_SIDE_YXZB]: 'operationIndex',
    [SIDE_CODE_ENUM.ENUM_SIDE_GLQX]: 'loadCurve',
    [SIDE_CODE_ENUM.ENUM_SIDE_CZXX]: 'DeptMessage',
    [SIDE_CODE_ENUM.ENUM_SIDE_GZJD]: '',
    [SIDE_CODE_ENUM.ENUM_SIDE_SSSJ]: 'assetRealTimeData',
    [SIDE_CODE_ENUM.ENUM_SIDE_GZGZ]: 'CommonJobTracking',
    [SIDE_CODE_ENUM.ENUM_SIDE_ZCXX]: 'AssetMessage',
  },
  er: {
    [SIDE_CODE_ENUM.ENUM_SIDE_YXZB]: 'secondPageOperationIndex',
    [SIDE_CODE_ENUM.ENUM_SIDE_GLQX]: 'loadCurve',
    [SIDE_CODE_ENUM.ENUM_SIDE_CZXX]: 'secondPageDeptMessage',
    [SIDE_CODE_ENUM.ENUM_SIDE_GZJD]: '',
    [SIDE_CODE_ENUM.ENUM_SIDE_SSSJ]: 'secondPageAssetRealTimeData',
    [SIDE_CODE_ENUM.ENUM_SIDE_GZGZ]: 'CommonJobTrackingTwo',
    [SIDE_CODE_ENUM.ENUM_SIDE_ZCXX]: 'secondPageAssetMessage',
  },
};
export const GRADE_ENUM = {
  SLIGHT: { text: '轻微', style: 'slight' },
  GENERAL: { text: '一般', style: 'common' },
  SERIOUS: { text: '严重', style: 'severity' },
};
// 侧边栏组件
export const sideCodeModal = {
  StationMonitor: {
    [SIDE_CODE_ENUM.ENUM_SIDE_YXZB]: {
      title: '运行指标',
      key: SIDE_CODE_ENUM.ENUM_SIDE_YXZB,
      Com: SideYxzb,
    },
    [SIDE_CODE_ENUM.ENUM_SIDE_GLQX]: {
      title: '功率曲线',
      key: SIDE_CODE_ENUM.ENUM_SIDE_GLQX,
      Com: SideGlqx,
    },
    [SIDE_CODE_ENUM.ENUM_SIDE_CZXX]: {
      title: '场站信息',
      isAmap: true,
      isActive: true,
      name: '地图缩略图',
      key: SIDE_CODE_ENUM.ENUM_SIDE_CZXX,
      Com: SideCzxx,
    },
  },
  CenterMonitor: {
    [SIDE_CODE_ENUM.ENUM_SIDE_YXZB]: {
      title: '运行指标',
      key: SIDE_CODE_ENUM.ENUM_SIDE_YXZB,
      Com: SideYxzb,
    },
    [SIDE_CODE_ENUM.ENUM_SIDE_GLQX]: {
      title: '功率曲线',
      key: SIDE_CODE_ENUM.ENUM_SIDE_GLQX,
      Com: SideGlqx,
    },
    [SIDE_CODE_ENUM.ENUM_SIDE_GZJD]: {
      title: '工作进度',
      key: SIDE_CODE_ENUM.ENUM_SIDE_GZJD,
      Com: SideGzjd,
    },
  },
  asset: {
    [SIDE_CODE_ENUM.ENUM_SIDE_SSSJ]: {
      title: '实时数据',
      key: SIDE_CODE_ENUM.ENUM_SIDE_SSSJ,
      Com: SideSssj,
    },
    [SIDE_CODE_ENUM.ENUM_SIDE_GZGZ]: {
      title: '工作跟踪',
      key: SIDE_CODE_ENUM.ENUM_SIDE_GZGZ,
      Com: SideGzgz,
    },
    [SIDE_CODE_ENUM.ENUM_SIDE_ZCXX]: {
      title: '资产信息',
      key: SIDE_CODE_ENUM.ENUM_SIDE_ZCXX,
      Com: SideZcxx,
    },
  },
};
