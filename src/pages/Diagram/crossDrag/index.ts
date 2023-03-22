import type { DragEvent } from 'react';
import type { AssemblyItemDataProps, AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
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
  const layout = item.type ? { ...overallLayout(item.data, true) } : {};
  if (!_.isEmpty(layout)) {
    // @ts-ignore
    const res: any = await modalRender.show({ ...layout });
    if (res?.index === 0) return;
    obj = { ...(res?.data || {}) };
  }

  if (item?.data?.batchaddPens) {
    const penList = calculatePoint(
      obj,
      x - (width * config.currentScale) / 2,
      y - (height * config.currentScale) / 2,
      layout,
      item.data,
    );

    penList?.length && penList.forEach((item) => canvas?.addPen(deepClone(item)));
    return;
  }
  addSinglePen(canvas, item, width, height, x, y, obj);
}

/**
 *
 * @param values form表单数据
 * @param x 拖拽点位X
 * @param y 拖拽点位Y
 * @param pdata
 * @returns
 */
export const PointKey = {
  E02L1: {
    dl: 'DC',
    dy: 'DV',
  },
  E02I2: {
    dl: 'Ia',
    dy: 'Ua',
  },
  E02I1: {
    dl: 'Ia',
    dy: 'Uab',
  },
  E02J1: {
    dl: 'DC',
    dy: 'DV',
  },
};

export const calculatePoint = (
  values,
  x: number,
  y: number,
  pdata: AssemblyItemDataProps,
  oPen,
) => {
  let attributeList: object[] = [];
  if (pdata?.filterAttrIdList?.length) {
    const objAttr = _.omit(_.keyBy(pdata.attributeList, 'id'), pdata?.filterAttrIdList);
    attributeList = Object.keys(objAttr).map((item) => objAttr[item]);
  }
  const tableAttr = pdata.attributeList?.filter((item) => item.type === 'table')[0]?.columns ?? [];
  // 分组
  const groupList = _.chunk(values?.stepId, values?.colNum || 1);
  const colList: any = [];
  const finalList: any[] = [];
  for (let index = 0; index < (values?.colNum || 1); index++) {
    colList.push([]);
  }
  groupList.forEach((itemlist) => {
    itemlist.forEach((item, index) => {
      colList[index].push(item);
    });
  });
  colList.forEach((el, colNum) => {
    const X =
      x +
      colNum * (values.width * config.currentScale + values.colSpacing * config.currentScale || 0);
    el.forEach((s, rowNum) => {
      const Y: number =
        y +
        rowNum *
          (values.height * config.currentScale + values.rowSpacing * config.currentScale || 0);
      const saveData = {
        ...(s || {}),
        type: values.type,
        handelType: pdata?.handelType,
        status: '',
        pointKeyObj: PointKey?.[values?.type],
      };
      finalList.push({
        data: saveData,
        id: s?.pointId,
        width: values.width * config.currentScale,
        height: values.height * config.currentScale,
        x: X,
        y: Y,
        ...oPen,
        attributeList: [...tableAttr],
      });
    });
  });
  return [...finalList];
};

const addSinglePen = (canvas, item, width, height, x, y, obj) => {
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
};
