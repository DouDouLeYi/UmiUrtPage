/*
 * @Author leecmm
 * @Date 2022-02-21 16:08:40
 * @FilePath /Users/yangli/topology-react/src/sugar/core/crossDrag/index.tsx
 */

import type { DragEvent } from 'react';
import type React from 'react';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { getCanvas, getContainer } from '@/pages/Sugar/candy/utils';
import _ from 'lodash';
import { deepClone } from '@topology/core';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { config } from '@/layouts/SugarLayout';
import { calculatePoint, calculatePointForList } from './helper';

let currentDrag: AssemblyItemProps | null = null;

async function resolveDrop(
  item: AssemblyItemProps,
  e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  dbclick: boolean = false,
) {
  const canvas = getCanvas();
  const { width = 100, height = 100 } = item.data.rect;
  // attributeList 组件配置列表项
  // initialValue  默认数据值
  // staticParams 静态数据项 组件类型等固定判断属性
  const { attributeList = [], initialValue = {}, staticParams = {} } = item?.data;
  let obj = {};
  if (attributeList.length > 0) {
    const res = await modalRender.show({
      column: attributeList,
      initialValue: initialValue,
      ...staticParams,
    });
    // @ts-ignore
    if (res?.index === 0) {
      return;
    }
    if (item?.data?.batchaddPens) {
      let penList = [];
      if (item?.data?.name === 'singleitem') {
        // @ts-ignore
        penList = calculatePoint(res?.data, x, y, item?.data);
      } else if (item?.data?.name === 'listitem') {
        // @ts-ignore
        penList = calculatePointForList(res?.data, x, y, item?.data);
      }
      canvas?.addPens(penList);
      return;
    }
    // @ts-ignore
    obj = { ...(res?.data || {}) };
    // 特殊处理
    if (item.type === 'main-select') {
      // @ts-ignore
      (res.data?.dataSource ?? []).forEach((m) => {
        if (config.pensData[m.value] === undefined) {
          config.pensData[m.value] = [];
        }
      });
    }
  }
  canvas?.addPen(
    deepClone({
      ..._.omit(item.data),
      width,
      height,
      x: Math.max(0, x - width / 2),
      y: Math.max(0, y - height / 2),
      ...(item.data?.staticParams ?? {}),
      data: {
        ...obj,
      },
    }),
  );
}

export const dragEventResolve = function (item: AssemblyItemProps) {
  return {
    draggable: true,
    onDragStart: () => {
      currentDrag = item;
    },
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
    },
    onDrop: () => {},
    onDragEnd: () => {},
    onDoubleClick: (e: React.MouseEvent) => {
      const container = getContainer();
      resolveDrop(
        deepClone(currentDrag),
        e,
        // @ts-ignore
        (container?.offsetWidth || 0) / 2 || 0,
        // @ts-ignore
        (container?.offsetHeight || 0) / 2 || 0,
        true,
      );
    },
  };
};

export const containerDragResolve = () => {
  return {
    onDragStart: () => {},
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
    },
    onDrop: (e: DragEvent<HTMLDivElement>) => {
      if (currentDrag) {
        const offsetX = Math.round(e.nativeEvent.offsetX) - config.translate.x;
        const offsetY = Math.round(e.nativeEvent.offsetY) - config.translate.y;
        resolveDrop(deepClone(currentDrag), e, offsetX, offsetY);
      }
      currentDrag = null;
    },
    onDragEnd: () => {},
  };
};

// async function resolveCutomDrop(
//   item: AssemblyItemProps,
//   _e: DragEvent<HTMLDivElement> | React.MouseEvent,
//   x: number,
//   y: number,
//   _dbclick: boolean = false,
// ) {
//   const canvas = getCanvas();
//
//   /**
//    * 思路：计算组件的宽高，计算组件的位置，计算组件的偏移量，计算组件的偏移量
//    */
//   const minX = Math.min(...item.pen.map((o: { x: any }) => o.x)); // 计算组件最小X轴位置
//   const minY = Math.min(...item.pen.map((o: { y: any }) => o.y)); // 计算组件最小Y轴位置
//
//   const xOffset = minX - x; // 计算组件X轴偏移量
//   const yOffset = minY - y; // 计算组件Y轴偏移量
//   const newPen = item.pen.map((o: { id: string | undefined; x: number; y: number }) => {
//     delete o.id;
//     return {
//       ...o,
//       x: Math.max(o.x - xOffset),
//       y: Math.max(o.y - yOffset),
//     };
//   });
//   console.log(newPen);
//
//   const obj: ITrModel = {
//     title: '组合组件配置',
//     props: newPen.map((v: { cType: any; data: any }) => {
//       const id = s8();
//       if (v.cType === 'tianrun') {
//         return {
//           id: id,
//           cType: v.cType,
//           data: Object.keys(v.data).map((item) => {
//             return {
//               label: TianRunEnum[item],
//               name: item,
//               required: true,
//             };
//           }),
//         };
//       } else {
//         return {
//           id: s8(),
//           cType: v.cType,
//           data: [
//             {
//               label: '数据',
//               name: `data`,
//               required: false,
//             },
//           ],
//         };
//       }
//     }),
//   };
//   const res = await TrModel.show(obj);
//   // console.log(res);
//
//   canvas?.addPens(deepClone(newPen));
// }
