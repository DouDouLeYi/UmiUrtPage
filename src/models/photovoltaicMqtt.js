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
    *onChangefirstEquipment({ payload, successCallback }, { put }) {
      yield put({
        type: 'onSavefirstEquipment',
        payload,
      });
      successCallback && successCallback();
    },
  },
  reducers: {
    onSaveData(state, { payload }) {
      return { ...state, ...payload };
    },
    onSavefirstEquipment(state, { payload }) {
      return { ...state, firstEquipment: { ...state.firstEquipment, ...payload } };
    },
  },
};
export default PhotovoltaicTVMqttModels;
