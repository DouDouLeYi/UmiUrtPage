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
  let obj = {};
  if ((item.data?.attributeList ?? []).length > 0) {
    const res = await modalRender.show({
      column: item.data?.attributeList ?? [],
      ...(item.data?.staticParams ?? {}),
    });
    // @ts-ignore
    if (res?.index === 0) {
      return;
    }
    // @ts-ignore
    obj = { ...(res?.data || {}) };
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
