/*
 * @Author leecmm
 * @Date 2022-02-21 16:08:40
 * @FilePath /Users/yangli/topology-react/src/sugar/core/crossDrag/index.tsx
 */

import type { DragEvent } from 'react';
import type React from 'react';
import type { AssemblyItemDataProps, AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { getCanvas, getContainer } from '@/pages/Sugar/candy/utils';
import _ from 'lodash';
import { deepClone, s8 } from '@topology/core';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { config, fileTempData, OPERATION_TYPE } from '@/pages/Sugar/helper';
import {
  calculatePoint,
  _getDeviceStatusPenlist,
  _getInformation,
  _getUnitValueList,
  _onCircleItem,
  _getTagUnit,
} from './helper';
import { history } from 'umi';
import message from '#/components/Message';
import { HttpCode } from '#/utils/contacts';
import { saveAssetNumsData, onAssociatedLedger } from '@/pages/Sugar/config/helper';
import emitter from '#/utils/events';
import { _onDragUnit, tekstkestoLayout, primitivesLayout } from '../config/index';
import pLoading from '#/components/PLoading';

let currentDrag: AssemblyItemProps | null = null;

interface ImodalData {
  index: 0 | 1; // modal状态返回标识
  data: Record<string, any>; // modal状态返回数据
}

async function resolveDrop(
  item: AssemblyItemProps,
  _e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _dbclick: boolean = false,
) {
  if (['PRIMITIVES', 'UNIT'].includes(config?.operationType ?? '') && !fileTempData?.code) {
    return message.info('请选择需要添加的文件夹');
  }
  if (['PRIMITIVES'].includes(config?.operationType ?? '')) {
    //@ts-ignore
    const pens: AssemblyItemProps[] = config.topology?.data().pens;
    if (pens?.length > 0) return message.info('已存在图元');
  }
  const canvas = getCanvas();
  const { width = 100, height = 100 } = item.data.rect;
  // attributeList 组件配置列表项
  // initialValue  默认数据值
  // staticParams 静态数据项 组件类型等固定判断属性
  // handelType 组件状态配置
  // @ts-ignore
  const {
    id = '',
    attributeList = [],
    initialValue = {},
    staticParams = {},
    span,
    handelType,
  } = item?.data;
  let obj = {};
  const cItem = config.globalData[id];
  if (cItem) {
    return message.warning('只能存在一个切换选择器');
  }
  if (attributeList.length > 0) {
    // @ts-ignore
    const res: ImodalData = await modalRender.show({
      column: attributeList,
      initialValue: initialValue,
      staticParams: staticParams,
      span,
      otherParams: {
        title: [OPERATION_TYPE.PRIMITIVES].includes(config?.operationType ?? '')
          ? '组件'
          : item?.name,
        isTitleNode: [OPERATION_TYPE.PRIMITIVES].includes(config?.operationType ?? ''),
      },
    });
    if (res?.index === 0) {
      return;
    }
    if (item?.data?.batchaddPens) {
      const penList = _getPensAfterDrag(res?.data, x, y, item?.data);
      penList?.length && canvas?.addPens(penList);
      return;
    }
    // @ts-ignore
    obj = { ...(res?.data || {}) };
    if (handelType) {
      Object.assign(obj, { handelType });
    }
  }
  if ([OPERATION_TYPE.PRIMITIVES].includes(config?.operationType ?? '')) {
    // @ts-ignore
    const res: any = await modalRender.show({
      ...primitivesLayout(),
      initialValue: item?.data?.initialValue ?? {},
    });
    if (res?.index === 0) return;
    Object.assign(obj, { ...(res?.data ?? {}), rid: s8() });
    const trPen = deepClone({
      ..._.omit(item.data, ['attributeList']),
      width: width * config.currentScale,
      height: height * config.currentScale,
      x: x - (width * config.currentScale) / 2,
      y: y - (height * config.currentScale) / 2,
      ...(item.data?.staticParams ?? {}),
      data: {
        ...obj,
      },
    });
    //@ts-ignore
    return canvas?.addPen(trPen);
  }
  const trPen = deepClone({
    ..._.omit(item.data),
    width: width * config.currentScale,
    height: height * config.currentScale,
    x: x - (width * config.currentScale) / 2,
    y: y - (height * config.currentScale) / 2,
    ...(item.data?.staticParams ?? {}),
    data: {
      ...obj,
    },
  });
  // 特殊处理
  //@ts-ignore
  if (trPen.data.isOverall === true) {
    config.onCreatGlobalItem(trPen);
  }
  //@ts-ignore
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
      const offsetX = Math.round(e.nativeEvent.offsetX) - config.translate.x;
      const offsetY = Math.round(e.nativeEvent.offsetY) - config.translate.y;
      if (currentDrag) {
        //@ts-ignore
        if ([OPERATION_TYPE.UNIT, OPERATION_TYPE.PRIMITIVES].includes(currentDrag.memberType)) {
          if (
            [OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(config?.operationType ?? '')
          ) {
            resolveCandyDrop(currentDrag, e, offsetX, offsetY);
          } else {
            resolveUnitDrop(currentDrag, e, offsetX, offsetY);
          }
          //@ts-ignore
        } else if ([OPERATION_TYPE.DIAGRAM].includes(currentDrag.memberType)) {
          resolveDrop(deepClone(currentDrag), e, offsetX, offsetY);
        } else {
          if (currentDrag?.isNotComponent && history?.location?.query?.folderType)
            return message.error('改组件不能作为组合组件使用');
          //@ts-ignore
          // if (deepClone(currentDrag)?.pens) {
          //   resolveCutomDrop(deepClone(currentDrag), e, offsetX, offsetY);
          // } else {
          resolveDrop(deepClone(currentDrag), e, offsetX, offsetY);
          // }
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
  //@ts-ignore
  const deepPens: AssemblyItemProps[] = deepClone(item.pens);
  const initialValue = deepPens.reduce((pre: any[], cur: AssemblyItemProps) => {
    if (cur?.cType === 'tianrun')
      return [...pre, { ...cur.initialValue, ...cur.data, type: 'input', pid: cur.id }];
    return pre;
  }, []);

  const emitId = s8();
  const customObj = {
    column: [
      {
        type: 'trCanvas',
        id: 'trCanvas',
        label: 'IOT相关',
        span: 8,
        pens: deepPens,
        canvasOptions: {},
        otherAttribute: {
          emitId: emitId,
        },
      },
      {
        type: 'table',
        id: 'canvasTable',
        label: 'IOT相关',
        span: 16,
        operation: 'partition',
        hideAction: true,
        otherAttribute: {
          emitId: emitId,
          globalHide: true,
          reviseSpan: true, // 特殊处理
        },
        otherTableAttribute: {
          hideOperationCol: true,
          hideAction: true,
        },
        columns: config.tianrunObj.isDraw
          ? [
              {
                type: 'select',
                label: '设备编号',
                id: 'deviceId',
                name: '设备编号',
                code: 'deviceId',
                defaultValue: true,
                otherAttribute: {
                  rules: [{ required: true, message: '请输入设备编号' }],
                  showSearch: true,
                },
                response: {
                  getGlobal: true,
                  dicUrl: 'deviceId',
                },
              },
              {
                type: 'select',
                label: '点位名称',
                id: 'tagName',
                name: '点位名称',
                code: 'tagName',
                defaultValue: true,
                otherAttribute: {
                  rules: [{ required: true, message: '请输入点位名称' }],
                  showSearch: true,
                },
                response: {
                  getGlobal: true,
                  dicUrl: 'tagName',
                },
              },
              {
                name: '默认值',
                code: 'defaultValue',
                type: 'input',
                label: '默认值',
                otherAttribute: {
                  rules: [{ required: true, message: '请输入默认值' }],
                },
                id: 'defaultValue',
                defaultValue: true,
              },
            ]
          : [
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
              {
                name: '默认值',
                code: 'defaultValue',
                type: 'input',
                label: '默认值',
                otherAttribute: {
                  rules: [{ required: true, message: '请输入默认值' }],
                },
                id: 'defaultValue',
                defaultValue: true,
              },
            ],
      },
    ],
    initialValue: {
      canvasTable: initialValue,
    },
    staticParams: {
      modalWidth: '800px',
      emitId: emitId,
    },
  };

  const res: any = await modalRender.show(customObj);
  if (res.index === 0 && res.data.canvasTable) return;
  const trPen = deepPens.map((v) => {
    const pen = deepClone(v);
    pen.data = {
      ...pen.data,
      ...res.data.canvasTable.find((v: { pid: any }) => v.pid === pen.id),
    };
    pen.attributeList = customObj.column.find((v) => v.id === 'canvasTable')?.columns || [];
    return pen;
  });

  /**
   * 思路：计算组件的宽高，计算组件的位置，计算组件的偏移量，计算组件的偏移量
   */
  const minX = Math.min(...deepPens.map((o) => o?.x || 0)); // 计算组件最小X轴位置
  const minY = Math.min(...deepPens.map((o) => o?.y || 0)); // 计算组件最小Y轴位置
  const maxX = Math.max(...deepPens.map((o) => o.x + o.width)); // 计算组件最大X轴位置
  const maxY = Math.max(...deepPens.map((o) => o.y + o.height)); // 计算组件最大Y轴位置
  const cutomWidth = maxX - minX; // 计算组件宽度
  const cutomHeight = maxY - minY; // 计算组件高度
  const xOffset = minX - x; // 计算组件X轴偏移量
  const yOffset = minY - y; // 计算组件Y轴偏移量

  const newPen = trPen.map((o) => {
    delete o.id;
    return {
      ...o,
      width: o.width * config.currentScale,
      height: o.height * config.currentScale,
      x: (o.x - xOffset) * config.currentScale - (cutomWidth * config.currentScale) / 2,
      y: (o.y - yOffset) * config.currentScale - (cutomHeight * config.currentScale) / 2,
    };
  });
  //@ts-ignore
  canvas?.addPens(deepClone(newPen));
}

/**
 * @param res modal弹窗数据
 * @param x 组件X轴偏移量
 * @param y 组件Y轴偏移量
 * @description drag后处理
 * @returns pens []
 */
const _getPensAfterDrag = (res: object, x: number, y: number, data: AssemblyItemDataProps) => {
  const { name } = data;
  switch (name) {
    case 'singleitem':
    case 'listitem':
      return calculatePoint(res, x, y, data);
    case 'deviceStatus':
      return _getDeviceStatusPenlist(res, x, y, data);
    case 'deviceInformation':
      return _getInformation(res, x, y, data);
    case 'unitValueLsit':
      return _getUnitValueList(res, x, y, data);
    case 'tagUnit':
      return _getTagUnit(res, x, y, data);
    default:
      break;
  }
};

const resolveCandyDrop = async (
  item,
  _e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _dbclick: boolean = false,
) => {
  if (['PRIMITIVES', 'UNIT'].includes(config?.operationType ?? '') && !fileTempData?.code) {
    return message.info('请选择需要添加的文件夹');
  }
  config.getTopology()?.inactive(); // 清空高亮画笔
  if (item.pens) {
    //@ts-ignore
    const deepPens: AssemblyItemProps[] = deepClone(JSON.parse(item.pens || '[]')).filter(
      (pen) => pen.name !== 'line',
    );
    const deepLinePens: AssemblyItemProps[] = deepClone(JSON.parse(item.pens || '[]')).filter(
      (pen) => pen.name === 'line',
    );
    if (deepPens?.length === 1 && deepPens[0].data.name !== '文本框') {
      let pen = deepClone(deepPens[0]);
      // @ts-ignore
      pen = { ..._.omit(pen, ['calculative', 'attributeList']), activeTab: true };
      if (['UNIT'].includes(config?.operationType ?? '')) {
        // @ts-ignore
        pen.data = { ...pen.data, sid: s8(), rid: s8() };
      }
      // @ts-ignore
      const res: ImodalData = await modalRender.show({
        ...primitivesLayout(),
        initialValue: pen.data ?? {},
      });
      if (res?.index === 0) return;
      const trPen = deepClone([{ ...pen, data: res.data }]);
      // @ts-ignore
      _onMovePens([...trPen, ...deepLinePens], x, y);
    } else {
      _onMovePens(deepPens, x, y);
    }
  } else {
    const canvas = getCanvas();
    const { width = 100, height = 100 } = item.data.rect;
    // @ts-ignore
    const { attributeList = [], initialValue = {}, staticParams = {}, span } = item?.data;
    let obj: any = {};
    let res: any = null;
    if (attributeList.length > 0) {
      // @ts-ignore
      res = await modalRender.show({
        column: attributeList,
        initialValue: initialValue,
        staticParams: staticParams,
        span,
      });
    }
    if (item?.data?.activeTab) {
      if (item?.data?.isTekstkesto) {
        const pens = config.topology?.data()?.pens ?? [];
        res = await modalRender.show({
          column: tekstkestoLayout(pens),
          initialValue: initialValue,
          staticParams: staticParams,
          otherParams: {
            title: '文本框',
            isTitleNode: true,
          },
        });
      }
    }
    if (res?.index === 0) return;
    // @ts-ignore
    obj = { ...(res?.data || {}) };
    let text = item.data.text;
    if (item?.data?.isTekstkesto) {
      const leftText = obj?.device === 1 ? obj?.deviceName : obj?.linkedDevice;
      const rightText = obj?.rightText ?? obj?.ledgerField_desc ?? '';
      text = rightText ? `${leftText} - ${rightText}` : leftText;
    }
    if (['UNIT'].includes(config?.operationType ?? '')) {
      Object.assign(obj, { sid: s8() });
    }
    let trPen = deepClone({
      ..._.omit(item.data),
      width: width * config.currentScale,
      height: height * config.currentScale,
      x: x - (width * config.currentScale) / 2,
      y: y - (height * config.currentScale) / 2,
      ...(item.data?.staticParams ?? {}),
      data: {
        ...obj,
      },
      // @ts-ignore
      text: text,
    });
    if (trPen?.activeTab) {
      trPen = _.omit(trPen, ['attributeList', 'markerText', 'staticParams']);
    }
    //@ts-ignore
    canvas?.addPen(trPen);
  }
};
const resolveUnitDrop = async (
  item,
  _e: DragEvent<HTMLDivElement> | React.MouseEvent,
  x: number,
  y: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _dbclick: boolean = false,
) => {
  const deepPens: AssemblyItemProps[] = deepClone(JSON.parse(item.pens || '[]'));
  // const unitPens = deepClone(deepPens).filter((pen) => !['文本框', 'line'].includes(pen.name));
  // const hidePens = deepClone(deepPens).filter((pen) => ['文本框', 'line'].includes(pen.name));
  if (['DIAGRAM'].includes(config?.operationType)) {
    //@ts-ignore
    modalRender.show({
      // @ts-ignore
      ..._onDragUnit(deepPens),
      // @ts-ignore
      deepPens,
      x,
      y,
      callBackFn: unitCallBack,
    });
    return;
  } else {
    // @ts-ignore
    const res: ImodalData = await modalRender.show(_onDragUnit(deepPens));
    if (res.index === 0) return;
    const _dragUnitPens = deepPens.map((item, index) => {
      // @ts-ignore
      delete item.attributeList;
      return {
        ...item,
        isUnit: true,
        activeTab: true,
        data: {
          ...item.data,
          ...(res.data?.device_information?.[index] ?? {}),
          ...(res.data?.IOT_asocio?.[index] ?? {}),
        },
      };
    });

    // @ts-ignore
    _onMovePens([..._dragUnitPens, ...hidePens], x, y);
  }
};
const unitCallBack = async (props) => {
  const {
    data: { IOT_asocio, device_information },
    model: { deepPens = [] },
  } = props;
  const dragUnitPens =
    deepPens?.map((item) => {
      let _pen = deepClone(item);
      // @ts-ignore
      _pen = _.omit(_pen, ['attributeList', 'markerText', 'staticParams']);
      const findUnit = device_information.find((item: any) => item?.rid === _pen?.data?.rid);
      const findUnitIndex = _.findIndex(
        device_information,
        (item: any) => item?.rid === _pen?.data?.rid,
      );
      if (findUnit) {
        return {
          ..._pen,
          isUnit: true,
          activeTab: true,
          data: {
            ..._pen.data,
            ...(findUnit ?? {}),
            ...(IOT_asocio?.[findUnitIndex] ?? {}),
          },
        };
      } else {
        return {
          ..._pen,
          activeTab: true,
        };
      }
    }) ?? [];
  // emitter.emit('onCancelModalRender');
  // _onMovePens(onPrefixIds(dragUnitPens), props?.model?.x ?? 0, props?.model?.y ?? 0);
  let isRepeat = false;
  const isFinish = dragUnitPens.every((v) => {
    if (v?.isUnit && v?.activeTab) {
      if (!v?.data?.locationName) {
        return false;
      }
      if (!isRepeat) isRepeat = isArrRepeat(v?.data?.subDevice ?? []);
      if (v?.data?.subDevice?.length) {
        return v?.data?.subDevice?.every((o) => {
          if (!o?.locationName) {
            return false;
          }
          return true;
        });
      }
    }
    return true;
  });
  if (!isFinish) return message.error('请输入子设备位置编码！');
  if (isRepeat) return message.error('子设备位置编码不能重复！');
  pLoading.show('请求中...');
  const res: any = await onLedgerText(onPrefixIds(dragUnitPens));
  pLoading.dismiss();
  if (res?.statusCode === HttpCode.SUCCESS) {
    emitter.emit('onCancelModalRender');
    //@ts-ignore
    _onMovePens(res.pens, props?.model?.x ?? 0, props?.model?.y ?? 0);
  } else {
    message.error(res?.message ?? '请求错误');
  }
};
/**
 * @description: 判断数组对象是否有相同值
 * @param {*} arr
 * @return {*}
 */
function isArrRepeat(arr) {
  const _arr = arr.map((v) => v.locationCode);
  let is_repeat = false;
  _arr.map((item, index) => {
    if (_arr.indexOf(item) != index) {
      is_repeat = true;
    }
  });
  return is_repeat;
}
async function _onMovePens(pens: AssemblyItemProps[], x: number, y: number) {
  const canvas = getCanvas();
  const movePens = deepClone(pens);

  /**
   * 思路：计算组件的宽高，计算组件的位置，计算组件的偏移量，计算组件的偏移量
   */
  const minX = Math.min(...movePens.map((o) => o?.x ?? 0)); // 计算组件最小X轴位置
  const minY = Math.min(...movePens.map((o) => o?.y ?? 0)); // 计算组件最小Y轴位置
  const maxX = Math.max(...movePens.map((o) => o?.x ?? 0 + o?.width ?? 10)); // 计算组件最大X轴位置
  const maxY = Math.max(...movePens.map((o) => o?.y ?? 0 + o?.height ?? 10)); // 计算组件最大Y轴位置
  const cutomWidth = maxX - minX; // 计算组件宽度
  const cutomHeight = maxY - minY; // 计算组件高度
  const conter = { x: minX + cutomWidth / 2, y: minY + cutomHeight / 2 }; // 计算组件中心点
  const xOffset = conter.x - x; // 计算组件X轴偏移量
  const yOffset = conter.y - y; // 计算组件Y轴偏移量
  const newPen = movePens.map((o) => {
    let _o = deepClone(o);
    if (!_o?.isLedger) _o = _.omit(o, ['id']);
    if (['DIAGRAM'].includes(config?.operationType)) {
      //@ts-ignore
      _o = _.omit(_o, ['attributeList', 'markerText', 'staticParams']);
      // if (_o?.isUnit) {
      //@ts-ignore
      // _o = { ..._o, data: _.omit(_o.data, ['subDevice']) };
      // }
    }
    return {
      ..._o,
      width: o.width * config.currentScale,
      height: o.height * config.currentScale,
      x: o.x - xOffset + (o.x - minX) * (config.currentScale - 1),
      y: o.y - yOffset + (o.y - minY) * (config.currentScale - 1),
    };
  });
  //@ts-ignore
  canvas?.addPens(deepClone(newPen));
}

/**
 * 台账相关的查详情、新增操作、绑定数据
 * @param 需要处理的接线图数组
 * @returns
 */
const onLedgerText = async (pens) => {
  return new Promise(async (resolve) => {
    let res: any = {};
    res = await saveAssetNumsData(pens);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    // 赋值前把 进度条放进去（进度条data数据才完整）
    res = onAssociatedLedger(_onCircleItem(pens));
    config.setTianrunObj({ assetByThirdclass: {} }); // 清空设备
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    return resolve({ statusCode: HttpCode.SUCCESS, pens: res.pens });
  });
};

/**
 * 给 所有data的id添加一个 前缀(除了did)
 * @param pens
 * @returns
 */
const onPrefixIds = (pens) => {
  const uid = _.random(0, 1000);
  const prefixIds = ['pid', 'sid', 'relId', 'rid'];
  return pens.map((v) => {
    const arr = _.intersection(Object.keys(v?.data ?? {}), prefixIds);
    let obj = {};
    arr?.forEach((b) => {
      obj = { ...obj, [b]: `${uid}-${v.data[b]}` };
    });
    v.data = { ...v.data, ...obj };
    return v;
  });
};
