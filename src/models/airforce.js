const AirForceModel = {
  namespace: 'airforce',
  state: {
    AMapData: {}, // gis风机列表
    operaAndstation: {}, //运行指标功率曲线
  },
  effects: {
    *getAMapList({ AMapData }, { put }) {
      yield put({
        type: 'setAMapList',
        AMapData,
      });
    },
    *onChangeData({ payload, successCallback }, { put }) {
      yield put({
        type: 'onSaveData',
        payload,
      });
      successCallback && successCallback();
    },
  },
  reducers: {
    setAMapList(state, { AMapData }) {
      return { ...state, AMapData };
    },
    onSaveData(state, { payload }) {
      return { ...state, ...payload };
    },
  },
};
export default AirForceModel;
