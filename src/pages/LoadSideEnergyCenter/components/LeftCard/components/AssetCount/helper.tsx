import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper';
import _ from 'lodash';

export const RIGHT_TOOL_LIST = [
  {
    name: '当前功率',
    unit: 'MW',
    toolKey: 'currentPower',
    valueKey: 'currentPower',
  },
  {
    name: '总装机容量',
    unit: 'MW',
    toolKey: 'totalCapacity',
    valueKey: 'totalCapacity',
  },
];

export const SCREENRIGHT_TOOL_LIST = [
  {
    name: '装机功率',
    unit: 'kW',
    toolKey: 'totalCapacity',
    valueKey: 'totalCapacity',
  },
  {
    name: '实时运行功率',
    unit: 'kW',
    toolKey: 'totalRealTimePower',
    valueKey: 'totalRealTimePower',
  },
];

export const STATION_STATUS = [
  {
    name: '正常',
    unit: '个',
    valueKey: 'normal',
    bgColor: '#28B28B',
  },
  {
    name: '离线',
    unit: '个',
    valueKey: 'interrupt',
    bgColor: '#CB7F27',
  },
  {
    name: '故障',
    unit: '个',
    valueKey: 'fault',
    bgColor: '#FC605C',
  },
];
export const SCREEN_STATION_STATUS = [
  {
    name: '正常运行',
    unit: '个',
    valueKey: 'normal',
    bgColor: '#28B28B',
  },
  {
    name: '离线',
    unit: '个',
    valueKey: 'interrupt',
    bgColor: '#CB7F27',
  },
  {
    name: '故障',
    unit: '个',
    valueKey: 'fault',
    bgColor: '#FC605C',
  },
];

export const getDepStust = (data: any, menuCode: string) => {
  let arr = [];
  if ([MENU_TYPE_CODE.ENERAY_CENTER].includes(menuCode)) {
    arr = [
      { title: 'normal', value: '1' },
      { title: 'interrupt', value: '2' },
      { title: 'fault', value: '3' },
    ];
  } else {
    arr = [
      { title: 'normal', value: '1' },
      { title: 'interrupt', value: '3' },
      { title: 'fault', value: '2' },
    ];
  }
  return _.reduce(
    arr,
    (pre, acc) => {
      return { ...pre, [acc.title]: _.filter(data, (item) => item.deptState === acc.value).length };
    },
    {},
  );
};
