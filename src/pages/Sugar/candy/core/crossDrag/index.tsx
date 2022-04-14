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
import type { Pen, Topology } from '@topology/core';
import { deepClone, s8 } from '@topology/core';
import SiSettingModal from '../../registerComp/SingleItem/SettingModal';
import { config } from '@/layouts/SugarLayout';
import TrModel from '@/pages/Sugar/candy/registerComp/TrModel';
import type { ITrModel } from '@/pages/Sugar/candy/registerComp/TrModel/helper';
import { TianRunEnum } from '@/pages/Sugar/candy/registerComp/TrModel/helper';

let currentDrag: AssemblyItemProps | null = null;

function resolveDrop(
  item: AssemblyItemProps,
  e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  dbclick: boolean = false,
) {
  const canvas = getCanvas();
  const { width = 100, height = 100 } = item.data.rect;
  const { name = '' } = item?.data; // 唯一标识
  const extendObj: any = {};
  if (item.type === 'tianrun') {
    extendObj.data = {
      typeName: item.icon,
      deviceId: '',
      tagName: '',
      _typename: item.name,
    };
    extendObj.cType = item.type;
  }
  // 拦截 弹窗配置
  if (item.type === 'react') {
    if (name === 'singleitem' || name === 'listitem') {
      handleEventModal(canvas, item, x, y);
      return;
    }
  }
  canvas?.addPen(
    deepClone({
      ..._.omit(item.data),
      width,
      height,
      x: Math.max(0, x - width / 2),
      y: Math.max(0, y - height / 2),
      ...extendObj,
    }),
  );
}

// 事件弹窗

async function handleEventModal(
  canvas: Topology | null,
  item: AssemblyItemProps,
  x: number,
  y: number,
) {
  const key = new Date().getTime() + '';
  // 传入初始化点位 根据配置生成
  const result = await SiSettingModal.show(
    {
      x,
      y,
      name: item?.data?.name,
    },
    key,
  );
  if (result) {
    canvas?.addPens(result);
  }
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
        item,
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
        switch (currentDrag.type) {
          case 'cutom':
            resolveCutomDrop(currentDrag, e, offsetX, offsetY);
            break;
          default:
            resolveDrop(currentDrag, e, offsetX, offsetY);
            break;
        }
      }
      currentDrag = null;
    },
    onDragEnd: () => {},
  };
};

async function resolveCutomDrop(
  item: AssemblyItemProps,
  _e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  _dbclick: boolean = false,
) {
  const canvas = getCanvas();

  /**
   * 思路：计算组件的宽高，计算组件的位置，计算组件的偏移量，计算组件的偏移量
   */
  const minX = Math.min(...item.pen.map((o: { x: any }) => o.x)); // 计算组件最小X轴位置
  const minY = Math.min(...item.pen.map((o: { y: any }) => o.y)); // 计算组件最小Y轴位置

  const xOffset = minX - x; // 计算组件X轴偏移量
  const yOffset = minY - y; // 计算组件Y轴偏移量
  const newPen = item.pen.map((o: { id: string | undefined; x: number; y: number }) => {
    delete o.id;
    return {
      ...o,
      x: Math.max(o.x - xOffset),
      y: Math.max(o.y - yOffset),
    };
  });
  console.log(newPen);

  const obj: ITrModel = {
    title: '组合组件配置',
    props: newPen.map((v: { cType: any; data: any }) => {
      const id = s8();
      if (v.cType === 'tianrun') {
        return {
          id: id,
          cType: v.cType,
          data: Object.keys(v.data).map((item) => {
            return {
              label: TianRunEnum[item],
              name: item,
              required: true,
            };
          }),
        };
      } else {
        return {
          id: s8(),
          cType: v.cType,
          data: [
            {
              label: '数据',
              name: `data`,
              required: false,
            },
          ],
        };
      }
    }),
  };
  const res = await TrModel.show(obj);
  // console.log(res);

  canvas?.addPens(deepClone(newPen));
}
