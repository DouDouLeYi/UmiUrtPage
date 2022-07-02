import _ from 'lodash';
export const BUTTON_LIST = [
  {
    title: '重置',
    key: 'reset',
  },
  {
    title: '查询',
    key: 'search',
  },
];

export const SELECT_TYPE_LIST = [
  {
    selectKey: 'regionList',
    selectName: '全部区域',
    valueKey: 'regionId',
    labelKey: 'regionName',
    dropdownMatchSelectWidth: false,
    showSearch: false,
    maxTagTextLength: 7,
    maxTagCount: 1,
  },
  {
    selectKey: 'farmList',
    selectName: '全部场站',
    valueKey: 'deptId',
    labelKey: 'farmNumName',
    dropdownMatchSelectWidth: false,
    showSearch: true,
    maxTagTextLength: 7,
    maxTagCount: 1,
  },
  {
    selectKey: 'userList',
    selectName: '全部人员',
    valueKey: 'userId',
    labelKey: 'username',
    dropdownMatchSelectWidth: false,
    showSearch: true,
    maxTagTextLength: 7,
    maxTagCount: 2,
  },
  {
    selectKey: 'taskTypeList',
    selectName: '全部类型',
    valueKey: 'taskType',
    labelKey: 'typeDesc',
    dropdownMatchSelectWidth: true,
    showSearch: false,
    maxTagTextLength: 7,
    maxTagCount: 3,
  },
  {
    selectKey: 'taskStatusList',
    selectName: '全部状态',
    valueKey: 'code',
    labelKey: 'name',
    dropdownMatchSelectWidth: true,
    showSearch: false,
    maxTagTextLength: 7,
    maxTagCount: 2,
  },
];

export const OTHER_OBJ = {
  taskTypeList: [
    {
      taskType: 'FH_QX_TASK',
      typeDesc: '缺陷',
    },
    {
      taskType: 'FH_GZ_TASK',
      typeDesc: '故障',
    },
    {
      taskType: 'FH_PT_TASK',
      typeDesc: '普通',
    },
    {
      taskType: 'FH_XJ_TASK',
      typeDesc: '巡检',
    },
  ],
  taskStatusList: [
    {
      code: '0',
      name: '待触发',
    },
    {
      code: '1',
      name: '待处理',
    },
    {
      code: '2',
      name: '处理中',
    },
    {
      code: '3',
      name: '已完成',
    },
  ],
};

export const getHeaderSearchObj = (initData: object) => {
  const initObj = {};
  SELECT_TYPE_LIST.forEach((item) => {
    initObj[item.selectKey] = initData[item.selectKey]
      ? initData[item.selectKey].map((i) => i[item.valueKey])
      : OTHER_OBJ[item.selectKey].map((i) => i[item.valueKey]);
  });
  // 多个场站下同一人员去重
  if (!_.isEmpty(initData.userList)) {
    initObj.userList = uniqUser(initData.userList).map((i) => i.userId);
  }
  return initObj;
};

export const uniqUser = (data: any) => {
  return _.uniqWith(
    _.map(data, (item) => {
      return { userId: item.userId, username: item.username };
    }),
    _.isEqual,
  );
};

export const getNewListByKey = (currentValues: any[], options: any[], key: string) => {
  const newKeyByObj = _.keyBy(options, key);
  const newOptions: any[] = [];
  currentValues.forEach((item) => {
    if (newKeyByObj[item]) {
      newOptions.push(newKeyByObj[item]);
    }
  });
  return newOptions;
};
