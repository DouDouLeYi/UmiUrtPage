const centralizedControlModel = {
  namespace: 'centralizedControl',
  state: {
    selectDeptObj: {}, // 选中的场集合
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
export default centralizedControlModel;
