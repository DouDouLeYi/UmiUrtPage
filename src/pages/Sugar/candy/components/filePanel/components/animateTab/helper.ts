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
  time?: string | number;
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
export const selectData: selectAnimateType[] = [
  { value: 'none', label: '无', time: '', animate: undefined },
  { value: 'bob', label: '上下跳动', time: 400, animate: bob },
  { value: 'leftRightBeat', label: '左右跳动', time: 300, animate: leftRightBeat },
  { value: 'heartbeat', label: '心跳', time: 500, animate: heartbeat },
  { value: 'success', label: '成功', animate: undefined },
  { value: 'warning', label: '警告' },
  { value: 'error', label: '错误' },
  { value: 'parade', label: '炫耀', time: 300, animate: parade },
];
export const lineAnimateTypeSelectData = [
  { value: 0, label: '水流' },
  { value: 1, label: '水珠流动' },
  { value: 2, label: '圆点' },
];
