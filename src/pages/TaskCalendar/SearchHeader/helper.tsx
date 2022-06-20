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
    selectKey: 'areaList',
    selectName: '全部区域',
    valueKey: 'id',
    labelKey: 'name',
    dropdownMatchSelectWidth: false,
    showSearch: false,
  },
  {
    selectKey: 'stationList',
    selectName: '全部场站',
    valueKey: 'id',
    labelKey: 'name',
    dropdownMatchSelectWidth: false,
    showSearch: true,
  },
  {
    selectKey: 'personList',
    selectName: '全部人员',
    valueKey: 'id',
    labelKey: 'name',
    dropdownMatchSelectWidth: false,
    showSearch: true,
  },
  {
    selectKey: 'typeList',
    selectName: '全部类型',
    valueKey: 'code',
    labelKey: 'name',
    dropdownMatchSelectWidth: true,
    showSearch: false,
  },
  {
    selectKey: 'statusList',
    selectName: '全部状态',
    valueKey: 'code',
    labelKey: 'name',
    dropdownMatchSelectWidth: true,
    showSearch: false,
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
