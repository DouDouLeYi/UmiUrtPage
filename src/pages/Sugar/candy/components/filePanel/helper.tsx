import { Select } from 'antd';
import React from 'react';

export interface TypesettingProps {
  title: string;
  keyVal: string;
}
export const ACTIVE_TYPE = {
  LINK: 0,
  CHANGE: 1,
  START_ANIMATION: 2,
  SUSPEND_ANIMATION: 3,
  STOP_ANIMATION: 4,
  JS: 5,
  WINDOW: 6,
  EMIT: 7,
};

export const event_name = {
  active: '选中',
  inactive: '取消选中',
  click: '单击',
  dblclick: '双击',
  enter: '鼠标进入',
  leave: '鼠标离开',
  mousedown: '鼠标按下',
  mouseup: '鼠标抬起',
  valueUpdate: '数据更新',
};

export const ACTIVE_LABEL = {
  [ACTIVE_TYPE.LINK]: '跳转链接',
  [ACTIVE_TYPE.CHANGE]: '更改属性',
  [ACTIVE_TYPE.START_ANIMATION]: '执行动画',
  [ACTIVE_TYPE.SUSPEND_ANIMATION]: '暂停动画',
  [ACTIVE_TYPE.STOP_ANIMATION]: '停止动画',
  [ACTIVE_TYPE.JS]: '执行JavaStript',
  [ACTIVE_TYPE.WINDOW]: '执行Window函数',
  [ACTIVE_TYPE.EMIT]: '自定义消息',
};

export const describe = {
  typeName: '类型',
  deviceId: '设备编号',
  tagName: '点位名称',
  _typename: '点位类别',
};

export const TypesettingList: TypesettingProps[] = [
  { title: '最大宽度', keyVal: 'width' },
  { title: '间距   ', keyVal: 'space' },
];
interface IDashArr {
  dash: number;
  lineDash: number[];
}
export const dashArr: IDashArr[] = [
  {
    dash: 0,
    lineDash: [],
  },
  {
    dash: 1,
    lineDash: [5, 5],
  },
  {
    dash: 2,
    lineDash: [10, 10],
  },
  {
    dash: 3,
    lineDash: [10, 10, 2, 10],
  },
];
