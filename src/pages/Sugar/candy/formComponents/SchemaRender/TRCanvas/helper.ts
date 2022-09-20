/*
 * @Autor: zhangzhihao
 * @Date: 2022-09-19 15:45:56
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-09-20 13:57:12
 * @FilePath: /src/pages/Sugar/candy/formComponents/SchemaRender/TRCanvas/helper.ts
 * @Description: topology组件方法
 */
import { deepClone } from '@topology/core';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import type { Options, LockState, Pen } from '@topology/core';
import _ from 'lodash';

export const canvasOptions: Options = {
  background: '#fff',
};

export const highlightPen = (topology, pen, emitId = 'trCanvasId') => {
  const scale = topology?.data()?.scale ?? 1;
  const tx = (pen?.x ?? 0) - 25 * scale;
  const ty = (pen?.y ?? 0) - 25 * scale;
  const tw = (pen?.width ?? 0) + 50 * scale;
  const th = (pen?.height ?? 0) + 50 * scale;
  return {
    color: '#1890ff',
    text: '',
    rect: {
      width: tw,
      height: th,
    },
    id: emitId,
    // background: '#1890ff3b',
    // lineDash: [5, 5],
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 10,
    paddingBottom: 10,
    name: 'square',
    width: tw,
    height: th,
    x: tx,
    y: ty,
    data: {},
    lineWidth: 1,
    fontSize: 12,
    lineHeight: 1.5,
    rotate: 0,
  };
};
export const onAddTopologyPens = (topology, pens: AssemblyItemProps[], locked: LockState = 1) => {
  let deepPens = deepClone(pens);
  if (!_.isArray(pens)) deepPens = [pens];
  topology?.addPens(deepPens as Pen[]);
  topology?.lock(locked);
  topology?.centerView();
};
// 缩小
export const onReduce = (topology) => {
  const scale = topology?.store.data.scale ?? 1;
  topology?.scale(scale - 0.1);
};
// 放大
export const onPlus = (topology) => {
  const scale = topology?.store.data.scale ?? 1;
  topology?.scale(scale + 0.1);
};
