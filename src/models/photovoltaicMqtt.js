const PhotovoltaicTVMqttModels = {
  namespace: 'PhotovoltaicTVMqtt',
  state: {
    siteData: {},
    lineList: [], //功率曲线
    firstEquipment: {}, //首页面的设备数据信息
  },
  effects: {
    *onChangeData({ payload, successCallback }, { put }) {
      yield put({
        type: 'onSaveData',
        payload,
      });
      successCallback && successCallback();
    },
  },
  reducers: {
    onSaveData(state, { payload }) {
      return { ...state, ...payload };
    },
  },
};
export default PhotovoltaicTVMqttModels;
