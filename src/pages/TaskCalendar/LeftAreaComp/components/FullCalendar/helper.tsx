import _ from 'lodash';

export interface IDate {
  key: string;
  value: string;
}

export const DATE_TYPE: IDate[] = [
  {
    key: 'month',
    value: '月',
  },
  {
    key: 'year',
    value: '年',
  },
];

const yearOptionList = (count: number) => {
  const leftYearList: any = _.fill(new Array(count), {});
  const rightYearList: any = _.fill(new Array(count), {});
  const nowYear: number = new Date().getFullYear();
  _.forEachRight(leftYearList, (item, index) => {
    const objLeft = {};
    Object.assign(objLeft, {
      key: nowYear - Number(index) - 1,
      title: `${nowYear - Number(index) - 1}年`,
    });
    leftYearList[count - Number(index) - 1] = objLeft;
  });
  _.forEach(rightYearList, (item, index) => {
    const objRight: any = {};
    Object.assign(objRight, {
      key: nowYear + index,
      title: `${nowYear + index}年`,
    });
    rightYearList[index] = objRight;
  });
  return [...leftYearList, ...rightYearList];
};

const monthOptionList = (count: number) => {
  const monthList: any[] = _.fill(new Array(count), {});
  _.forEach(monthList, (_, index) => {
    const obj: any = {};
    Object.assign(obj, {
      key: Number(index),
      title: `${index + 1}月`,
    });
    monthList[index] = obj;
  });
  return monthList;
};

export const TYPE_COMP_SELECT = [
  {
    key: 'year',
    options: yearOptionList(12),
    valueKey: 'yearValue',
  },
  {
    key: 'month',
    options: monthOptionList(12),
    valueKey: 'monthValue',
  },
];

export const FOOTER_TYPE_LIST = [
  {
    key: 'FH_GZ_TASK',
    title: '故障',
    backGround: '#FD4F43',
  },
  {
    key: 'FH_QX_TASK',
    title: '缺陷',
    backGround: '#FF9F0A',
  },
  {
    key: 'FH_PT_TASK',
    title: '普通',
    backGround: '#18A0FB',
  },
  {
    key: 'FH_XJ_TASK',
    title: '巡检',
    backGround: '#30D485',
  },
  {
    key: 'completed',
    title: '已完成',
    backGround: '#A7A8A9',
  },
  {
    key: 'undone',
    title: '未完成',
    backGround: '#222629',
  },
];

export const FOOTER_TYPE_OBJ = _.keyBy(FOOTER_TYPE_LIST, 'key');

export const STATUS_OBJ = {
  COMPLETED: '1',
  UNDONE: '0',
};

export const MAX_NUMBER = {
  year: 14 * 7,
  month: 5 * 3,
};
