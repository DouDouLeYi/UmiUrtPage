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
import { deepClone, s8 } from '@topology/core';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { config } from '@/layouts/SugarLayout';
import { calculatePoint } from './helper';
import Message from '#/components/Message';
import { history } from 'umi';

let currentDrag: AssemblyItemProps | null = null;
interface CrossDragProps {
  id: string;
  name: string;
  pens: AssemblyItemProps[];
}

async function resolveDrop(
  item: AssemblyItemProps,
  e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  dbclick: boolean = false,
) {
  const canvas = getCanvas();
  // @ts-ignore
  if (item?.data?.isCompFromConf) {
    const minX = Math.min(...item?.data?.conf.map((o) => o?.x || 0)); // 计算组件最小X轴位置
    const minY = Math.min(...item?.data?.conf.map((o) => o?.y || 0)); // 计算组件最小Y轴位置
    const xOffset = minX - x; // 计算组件X轴偏移量
    const yOffset = minY - y; // 计算组件Y轴偏移量
    const newPen = item?.data?.conf.map((o) => {
      delete o.id;
      return {
        ...o,
        x: Math.max(o.x - xOffset),
        y: Math.max(o.y - yOffset),
      };
    });

    canvas?.addPens(deepClone(newPen));
    return;
  }
  const { width = 100, height = 100 } = item.data.rect;
  // attributeList 组件配置列表项
  // initialValue  默认数据值
  // staticParams 静态数据项 组件类型等固定判断属性
  const { attributeList = [], initialValue = {}, staticParams = {} } = item?.data;
  let obj = {};
  // 特殊处理判断
  // @ts-ignore

  const cItem = config.globalData[item.data.id];
  if (cItem) {
    return Message.warning('只能存在一个切换选择器');
  }

  if (attributeList.length > 0 && !history?.location?.query?.folderType) {
    const res = await modalRender.show({
      column: attributeList,
      initialValue: initialValue,
      staticParams: staticParams,
    });
    // @ts-ignore
    if (res?.index === 0) {
      return;
    }
    if (item?.data?.batchaddPens) {
      let penList = [];
      if (['singleitem', 'listitem'].includes(item?.data?.name)) {
        // @ts-ignore
        penList = calculatePoint(res?.data, x, y, item?.data);
      }
      canvas?.addPens(penList);
      return;
    }
    // @ts-ignore
    obj = { ...(res?.data || {}) };
  }
  const trPen = deepClone({
    ..._.omit(item.data),
    width,
    height,
    x: Math.max(0, x - width / 2),
    y: Math.max(0, y - height / 2),
    ...(item.data?.staticParams ?? {}),
    data: {
      ...obj,
    },
  });

  // 特殊处理
  if (trPen.data.isOverall === true) {
    config.onCreatGlobalItem(trPen);
  }
  canvas?.addPen(trPen);
}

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
      if (currentDrag) {
        const offsetX = Math.round(e.nativeEvent.offsetX) - config.translate.x;
        const offsetY = Math.round(e.nativeEvent.offsetY) - config.translate.y;
        if (deepClone(currentDrag)?.pens) {
          resolveCutomDrop(deepClone(currentDrag), e, offsetX, offsetY);
        } else {
          resolveDrop(deepClone(currentDrag), e, offsetX, offsetY);
        }
      }
      currentDrag = null;
    },
    onDragEnd: () => {},
  };
};

async function resolveCutomDrop(
  item: CrossDragProps,
  _e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  _dbclick: boolean = false,
) {
  const canvas = getCanvas();
  const deepPens: AssemblyItemProps[] = deepClone(item.pens);
  const initialValue = deepPens.reduce((pre: any[], cur: AssemblyItemProps) => {
    if (cur?.cType === 'tianrun') return [...pre, { ...cur.data, type: 'input', pid: cur.id }];
    return pre;
  }, []);

  const emitId = s8();
  const a = {
    column: [
      {
        type: 'trCanvas',
        id: 'trCanvas',
        label: 'IOT相关:',
        span: 8,
        pens: deepPens,
        canvasOptions: {
          activeColor: '#808080',
          background: '#ffffff',
          color: '#808080',
          hoverColor: '#808080',
          textColor: '#808080',
          locked: 1,
        },
        otherAttribute: {
          emitId: emitId,
        },
      },
      {
        type: 'table',
        id: 'TRCanvasId',
        label: 'IOT相关:',
        span: 16,
        operation: 'partition',
        hideAction: true,
        otherAttribute: {
          emitId: emitId,
        },
        otherTableAttribute: {
          hideOperationCol: true,
          hideAction: true,
        },
        columns: [
          {
            name: '设备编号',
            code: 'deviceId',
            type: 'input',
            otherAttribute: {
              rules: [{ required: true, message: '请输入设备编号' }],
            },
          },
          {
            name: '点位名称',
            code: 'tagName',
            type: 'input',
            otherAttribute: {
              rules: [{ required: true, message: '请输入点位名称' }],
            },
          },
        ],
      },
    ],
    initialValue: {
      TRCanvasId: initialValue,
    },
    staticParams: {
      modalWidth: '800px',
    },
  };

  const res = await modalRender.show(a);
  if ((res as any).index === 0) return;
  const trPen = deepPens.map((v) => {
    const pen = deepClone(v);
    pen.data = {
      ...pen.data,
      ...(res as any).data.TRCanvasId.find((v: { pid: any }) => v.pid === pen.id),
    };
    return pen;
  });

  /**
   * 思路：计算组件的宽高，计算组件的位置，计算组件的偏移量，计算组件的偏移量
   */
  const minX = Math.min(...deepPens.map((o) => o?.x || 0)); // 计算组件最小X轴位置
  const minY = Math.min(...deepPens.map((o) => o?.y || 0)); // 计算组件最小Y轴位置
  // attributeList 组件配置列表项
  // initialValue  默认数据值
  // staticParams 静态数据项 组件类型等固定判断属性
  // const { attributeList = [], initialValue = {}, staticParams = {} } = item?.data;

  const xOffset = minX - x; // 计算组件X轴偏移量
  const yOffset = minY - y; // 计算组件Y轴偏移量
  const newPen = trPen.map((o) => {
    delete o.id;
    return {
      ...o,
      x: Math.max(o.x - xOffset),
      y: Math.max(o.y - yOffset),
    };
  });

  canvas?.addPens(deepClone(newPen));
}
