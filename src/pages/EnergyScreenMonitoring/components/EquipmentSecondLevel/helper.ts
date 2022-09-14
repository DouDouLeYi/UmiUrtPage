export const DEVICE_MODEL = {
  AC: 'TCCNV1_ALL_IN_ONE_AC', //空调系统
  PCS: 'TCCNV1_ALL_IN_ONE_PCS', //PCS
  BATTERY_SYSTEM: 'TCCNV1_ALL_IN_ONE_BATTERY_SYSTEM', //电池系统
  RTU: 'TCCNV1_ALL_IN_ONE_RTU', //RTU
  XF: 'TCCNV1_ALL_IN_ONE_XF', // 消防
};

export const DEVICE_MODEL_MODULAR_CODE = {
  // 空调系统
  [DEVICE_MODEL.AC]: {
    realData: 'KongTiaosecondPageAssetRealTimeData', //  实时数据
    lineChart: '', // 实时数据 折线图
    assets: 'E1322secondPageAssetMessage', //  资产信息
  },
  // PCS
  [DEVICE_MODEL.PCS]: {
    realData: 'PCSsecondPageAssetRealTimeData', //  实时数据
    lineChart: 'assetLoadCurve', // 实时数据 折线图   PCS折线图暂时
    assets: 'E1321secondPageAssetMessage', //  资产信息
  },
  // RTU
  [DEVICE_MODEL.RTU]: {
    realData: 'RTUsecondPageAssetRealTimeData', // 实时数据
    lineChart: '', // 实时数据 折线图
    assets: 'E0831secondPageAssetMessage', //  资产信息
  },
  // 消防
  [DEVICE_MODEL.XF]: {
    realData: 'XiaoFangsecondPageAssetRealTimeData', //  实时数据
    lineChart: '', // 实时数据 折线图
    assets: 'E0911secondPageAssetMessage', //  资产信息
  },
  // 电池系统
  [DEVICE_MODEL.BATTERY_SYSTEM]: {
    realData: 'DianChisecondPageAssetRealTimeData', //  实时数据
    lineChart: 'dcAssetLoadCurve', // 实时数据 折线图
    assets: 'E1331secondPageAssetMessage', //  资产信息
  },
};
