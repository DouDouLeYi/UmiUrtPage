const PhotovoltaicTVModels = {
  namespace: 'PhotovoltaicTV',
  state: {
    deptNum: '', // 场站num
    deptId: 0, // 场站id
    disPlay: '',
    deptList: [], // 场
    checkDeptList: [], // 选中的场
    allDeptList: [], // 选中的场
    partData: {},
    stationType: '', //判断是哪个项目，光伏，集控，还是储能，公用接口通过这个来判断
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
export default PhotovoltaicTVModels;
