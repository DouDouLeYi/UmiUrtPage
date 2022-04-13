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
import { deepClone } from '@topology/core';
import SiSettingModal from '../../registerComp/SingleItem/SettingModal';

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
    if (name === 'singleitem') {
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

// 组合组件
export const dragCustomEventResolve = function (item: AssemblyItemProps) {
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
        const offsetX = Math.round(e.nativeEvent.offsetX);
        const offestY = Math.round(e.nativeEvent.offsetY);
        resolveDrop(currentDrag, e, offsetX, offestY);
      }
      currentDrag = null;
    },
    onDragEnd: () => {},
  };
};
