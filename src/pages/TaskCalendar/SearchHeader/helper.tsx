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
    valueKey: 'id',
    labelKey: 'name',
    dropdownMatchSelectWidth: false,
    showSearch: false,
    maxTagTextLength: 7,
    maxTagCount: 1,
  },
  {
    selectKey: 'farmList',
    selectName: '全部场站',
    valueKey: 'farmNum',
    labelKey: 'farmNumDesc',
    dropdownMatchSelectWidth: false,
    showSearch: true,
    maxTagTextLength: 7,
    maxTagCount: 1,
  },
  {
    selectKey: 'userList',
    selectName: '全部人员',
    valueKey: 'userId',
    labelKey: 'userName',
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

export const getHeaderSearchObj = (initData: object) => {
  const initObj = {};
  SELECT_TYPE_LIST.forEach((item) => {
    initObj[item.selectKey] = initData[item.selectKey].map((i) => i[item.valueKey]);
  });
  return initObj;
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
