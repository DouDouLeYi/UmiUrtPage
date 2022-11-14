import type { DragEvent } from 'react';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { config } from '@/pages/Sugar/helper';
import { deepClone } from '@topology/core';
import { getCanvas, getContainer } from '@/pages/Sugar/candy/utils';
import _ from 'lodash';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { overallLayout } from './layout';

let currentDrag: AssemblyItemProps | null = null;

export const dragEventResolve = function (item: AssemblyItemProps) {
  const sugar = document.getElementById('sugarContainer');
  return {
    draggable: true,
    onDragStart: () => {
      currentDrag = item;
      if (sugar) {
        sugar.setAttribute('data-mark', 'move');
      }
    },
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
    },
    onDrop: () => {},
    onDragEnd: () => {
      if (sugar) {
        sugar.setAttribute('data-mark', 'noMove');
      }
    },
    onDoubleClick: (e: React.MouseEvent) => {
      const container = getContainer();
      resolveDrop(
        deepClone(item),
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
      const offsetX = Math.round(e.nativeEvent.offsetX) - config.translate.x;
      const offsetY = Math.round(e.nativeEvent.offsetY) - config.translate.y;
      if (currentDrag) {
        resolveDrop(deepClone(currentDrag), e, offsetX, offsetY);
      }
      currentDrag = null;
    },
    onDragEnd: () => {},
  };
};

async function resolveDrop(
  item: AssemblyItemProps,
  _e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _dbclick: boolean = false,
) {
  const canvas = getCanvas();
  const { width = 100, height = 100 } = item.data.rect;
  // @ts-ignore
  let obj = { ...(item?.data?.data ?? {}) };
  const layout = item.type ? { ...overallLayout(item.data) } : {};
  if (!_.isEmpty(layout)) {
    // @ts-ignore
    const res: any = await modalRender.show({ ...layout });
    if (res?.index === 0) return;
    obj = { ...(res?.data || {}) };
  }
  const trPen = deepClone({
    ..._.omit(item?.data),
    width: width * config.currentScale,
    height: height * config.currentScale,
    x: x - (width * config.currentScale) / 2,
    y: y - (height * config.currentScale) / 2,
    data: {
      ...obj,
    },
  });
  //@ts-ignore
  canvas?.addPen(trPen);
}
