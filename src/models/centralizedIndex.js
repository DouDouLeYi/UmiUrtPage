const centralizedModel = {
  namespace: 'centralized',
  state: {
    deptNum: '', // 场站num
    deptId: 0, // 场站id
    eventSeletData: {},
  },
  effects: {
    *onEventSeletData({ payload }, { select, put }) {
      const { eventSeletData } = yield select((_) => _.centralized);
      yield put({
        type: 'onSaveData',
        payload: {
          ...payload,
          eventSeletData: { ...eventSeletData, secondaryHeadState: 'notEliminated' },
        },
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
    onSaveData(state, { payload }) {
      return { ...state, ...payload };
    },
  },
};
export default centralizedModel;
