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
  const leftyearList: any = _.fill(new Array(count), {});
  const rightyearList: any = _.fill(new Array(count), {});
  const nowYear: number = new Date().getFullYear();
  _.forEachRight(leftyearList, (item, index) => {
    const objLeft = {};
    Object.assign(objLeft, {
      key: nowYear - Number(index) - 1,
      title: `${nowYear - Number(index) - 1}年`,
    });
    leftyearList[count - Number(index) - 1] = objLeft;
  });
  _.forEach(rightyearList, (item, index) => {
    const objRifht: any = {};
    Object.assign(objRifht, {
      key: nowYear + index + 1,
      title: `${nowYear + index}年`,
    });
    rightyearList[index] = objRifht;
  });
  return [...leftyearList, { key: nowYear, title: `${nowYear}年` }, ...rightyearList];
};

const monthOptionList = (count: number) => {
  const monthList: any[] = _.fill(new Array(count), {});
  _.forEach(monthList, (_, index) => {
    const obj: any = {};
    Object.assign(obj, {
      key: Number(index + 1),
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
    key: 'fault',
    title: '故障',
    backGround: '#FD4F43',
  },
  {
    key: 'defect',
    title: '缺陷',
    backGround: '#FF9F0A',
  },
  {
    key: 'ordinary',
    title: '普通',
    backGround: '#18A0FB',
  },
  {
    key: 'inspection',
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
