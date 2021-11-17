import moment from 'moment';
const TIME_DIMENSION = [
  {
    name: '实时数据',
    value: 'actual',
  },
  // {
  //   name: '一分钟数据',
  //   value: 'one',
  // },
  // {
  //   name: '十分钟数据',
  //   value: 'ten',
  // },
  // {
  //   name: '日数据',
  //   value: 'day',
  // },
];

export const toolBarList = [
  {
    type: 'deptName',
    placeholder: '选择项目',
    name: 'deptName',
    width: 130,
    size: 'large',
  },
  {
    type: 'asset',
    placeholder: '选择设备',
    name: 'assetNums',
    options: [],
    mode: 'multiple',
    width: 250,
    size: 'large',
  },
  {
    type: 'timeDimensionEnum',
    placeholder: '数据颗粒度',
    name: 'timeDimensionEnum',
    options: TIME_DIMENSION,
    width: 120,
    size: 'large',
  },
  {
    type: 'rangePicker',
    width: 360,
    placeholder: ['开始日期', '结束日期'],
    name: 'time',
    size: 'large',
    defaultValue: [moment(moment().subtract(1, 'hours')), moment()],
  },
];
