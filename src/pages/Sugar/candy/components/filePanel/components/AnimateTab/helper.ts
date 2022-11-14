import type { Pen } from '@topology/core';

export interface TrPen extends Pen {
  data?: any;
  cType?: string;
  attributeList?: any[];
  staticParams?: object;
}
export interface selectAnimateType {
  value: string;
  label: string;
  showDuration?: string | number;
  animate?: any[];
}
const bob = [
  {
    duration: 100,
    y: 10,
  },
  {
    duration: 100,
    y: -10,
  },
  {
    duration: 200,
    y: -10,
  },
];
const leftRightBeat = [
  {
    duration: 100,
    x: 10,
  },
  {
    duration: 100,
    x: -10,
  },
  {
    duration: 200,
    x: -10,
  },
];
const heartbeat = [
  {
    duration: 0,
    scale: 0.99,
  },
  {
    duration: 200,
    scale: 1.03,
  },
  {
    duration: 400,
    scale: 0.99,
  },
];
const parade = [
  {
    duration: 100,
    rotate: 10,
  },
  {
    duration: 100,
    rotate: -10,
  },
  {
    duration: 100,
    rotate: 0,
  },
];
const success = [
  {
    duration: 100,
    background: '#52c41a',
  },
];
const warning = [
  {
    duration: 100,
    background: '#faad14',
  },
];

const error = [
  {
    duration: 100,
    background: '#f5222d',
  },
];
export const selectData: selectAnimateType[] = [
  { value: 'none', label: '无', showDuration: '', animate: undefined },
  { value: 'bob', label: '上下跳动', showDuration: 400, animate: bob },
  { value: 'leftRightBeat', label: '左右跳动', showDuration: 300, animate: leftRightBeat },
  { value: 'heartbeat', label: '心跳', showDuration: 500, animate: heartbeat },
  { value: 'success', label: '成功', animate: success },
  { value: 'warning', label: '警告', animate: warning },
  { value: 'error', label: '错误', animate: error },
  { value: 'parade', label: '炫耀', showDuration: 300, animate: parade },
  // { value: 'custom', label: '自定义', time: 1100 },
];
export const lineAnimateTypeSelectData = [
  { value: 0, label: '水流' },
  { value: 1, label: '水珠流动' },
  { value: 2, label: '圆点' },
];
