import _ from 'lodash';
import type { AssemblyItemDataProps } from '../assembly';
import { config } from '@/pages/Sugar/helper';
import { s8 } from '@topology/core';

const titleConf = {
  text: '',
  rect: {
    width: 220,
    height: 30,
  },
  name: 'text',
  width: 220,
  height: 33,
  data: {},
  lineWidth: 1,
  fontSize: '20',
  textAlign: 'left',
  textColor: '#ffffff',
};
/**
 *
 * @param values form表单数据
 * @param x 拖拽点位X
 * @param y 拖拽点位Y
 * @param pdata
 * @returns
 */
export const calculatePoint = (values, x: number, y: number, pdata: AssemblyItemDataProps) => {
  let attributeList: object[] = [];
  if (pdata?.filterAttrIdList?.length) {
    const objAttr = _.omit(_.keyBy(pdata.attributeList, 'id'), pdata?.filterAttrIdList);
    attributeList = Object.keys(objAttr).map((item) => objAttr[item]);
  }
  const tableAttr = pdata.attributeList?.filter((item) => item.type === 'table')[0]?.columns ?? [];
  // 分组
  const groupList = _.chunk(values?.stepId, values?.colNum || 1);
  const colList: any = [];
  const finalList: object[] = [];
  // 不能使用 lodash fill方法创造空数组
  for (let index = 0; index < (values?.colNum || 1); index++) {
    colList.push([]);
  }
  groupList.forEach((itemlist) => {
    itemlist.forEach((item, index) => {
      colList[index].push(item);
    });
  });
  // 几列数据作处理
  colList.forEach((el, colNum) => {
    // 列
    // 计算点位 X， Y
    // X = x + 宽* 1 + 列间距* 1
    const X = x + colNum * (values.width + values.colSpacing || 0);
    el.forEach((s, rowNum) => {
      let Y: number = y + rowNum * (values.height + values.rowSpacing || 0);
      if (values?.headerTitle) {
        Y = y + rowNum * (values.height + values.rowSpacing) + 50;
      }
      finalList.push({
        data: {
          ...s,
          justifyContent: values.justifyContent,
          isBorder: values.isBorder,
          isBorderBottom: values.isBorderBottom,
          hasStyles: values?.hasStyles,
          handelType: pdata?.handelType,
          statusKey: values?.statusKey,
        },
        name: 'singleitem',
        id: s.pointId,
        width: values.width * config.currentScale,
        height: values.height * config.currentScale,
        x: X,
        y: Y,
        disableAnchor: true,
        disableInput: true,
        lineWidth: 0,
        attributeList: [...attributeList, ...tableAttr],
      });
    });
  });
  if (values?.headerTitle) {
    const titleCom = Object.keys(titleConf).reduce((pre, key) => {
      if (['width', 'height'].includes(key)) {
        return { ...pre, [key]: titleConf[key] * config.currentScale };
      }
      return { ...pre, [key]: titleConf[key] };
    }, {});
    return [{ ...titleCom, x, y, text: values?.headerTitle }, ...finalList];
  }
  return [...finalList];
};

export const _getDeviceStatusPenlist = (
  values,
  x: number,
  y: number,
  pdata: AssemblyItemDataProps,
) => {
  const headerTitle = {
    ...titleConf,
    rect: {
      width: 120,
      height: 30,
    },
    name: 'text',
    width: 120,
    height: 16,
  };
  return [
    { ...headerTitle, x, y, text: values?.headerTitle },
    {
      data: {},
      name: 'deviceStatus',
      width: 82,
      height: 21,
      x: x + 180 + 120,
      y: y,
      disableAnchor: true,
      disableInput: true,
      lineWidth: 0,
    },
  ];
};

export const _getInformation = (values, x: number, y: number, pdata: AssemblyItemDataProps) => {
  let attributeList: object[] = [];
  if (pdata?.filterAttrIdList?.length) {
    const objAttr = _.omit(_.keyBy(pdata.attributeList, 'id'), pdata?.filterAttrIdList);
    attributeList = Object.keys(objAttr).map((item) => objAttr[item]);
  }
  const tableAttr = pdata.attributeList?.filter((item) => item.type === 'table')[0]?.columns ?? [];
  // 分组
  const groupList = _.chunk(values?.stepId, values?.colNum || 1);
  const colList: any = [];
  const finalList: object[] = [];
  // 不能使用 lodash fill方法创造空数组
  for (let index = 0; index < (values?.colNum || 1); index++) {
    colList.push([]);
  }
  groupList.forEach((itemlist) => {
    itemlist.forEach((item, index) => {
      colList[index].push(item);
    });
  });
  // 几列数据作处理
  colList.forEach((el, colNum) => {
    // 列
    // 计算点位 X， Y
    // X = x + 宽* 1 + 列间距* 1
    const X =
      x + colNum * (values.width * config.currentScale + values.colSpacing * config.currentScale);
    el.forEach((s, rowNum) => {
      let Y: number =
        y +
        rowNum * (values.height * config.currentScale + values.rowSpacing * config.currentScale);
      if (values?.headerTitle) {
        Y =
          y +
          rowNum * (values.height + values.rowSpacing * config.currentScale) +
          50 * config.currentScale;
      }
      finalList.push({
        data: {
          ...s,
          isBorder: values.isBorder,
          isBorderBottom: values.isBorderBottom,
          hasIcon: values?.hasIcon,
          hasStyles: values?.hasStyles,
          statusKey: values?.statusKey,
          handelType: pdata?.handelType,
        },
        name: 'deviceInformation',
        id: s.pointId,
        width: values.width * config.currentScale,
        height: values.height * config.currentScale,
        x: X,
        y: Y,
        disableAnchor: true,
        disableInput: true,
        lineWidth: 0,
        attributeList: [...attributeList, ...tableAttr],
      });
    });
  });
  if (values?.headerTitle) {
    const titleCom = Object.keys(titleConf).reduce((pre, key) => {
      if (['width', 'height'].includes(key)) {
        return { ...pre, [key]: titleConf[key] * config.currentScale };
      }
      return { ...pre, [key]: titleConf[key] };
    }, {});
    return [{ ...titleCom, x, y, text: values?.headerTitle }, ...finalList];
  }
  return [...finalList];
};
export const _getUnitValueList = (values, x: number, y: number, pdata: AssemblyItemDataProps) => {
  let attributeList: object[] = [];
  if (pdata?.filterAttrIdList?.length) {
    const objAttr = _.omit(_.keyBy(pdata.attributeList, 'id'), pdata?.filterAttrIdList);
    attributeList = Object.keys(objAttr).map((item) => objAttr[item]);
  }
  const tableAttr = pdata.attributeList?.filter((item) => item.type === 'table')[0]?.columns ?? [];
  // 分组
  const groupList = _.chunk(values?.stepId, values?.colNum || 1);
  const colList: any = [];
  const finalList: object[] = [];
  // 不能使用 lodash fill方法创造空数组
  for (let index = 0; index < (values?.colNum || 1); index++) {
    colList.push([]);
  }
  groupList.forEach((itemlist) => {
    itemlist.forEach((item, index) => {
      colList[index].push(item);
    });
  });
  // 几列数据作处理
  colList.forEach((el, colNum) => {
    // 列
    // 计算点位 X， Y
    // X = x + 宽* 1 + 列间距* 1
    const X =
      x + colNum * (values.width * config.currentScale + values.colSpacing * config.currentScale);
    el.forEach((s, rowNum) => {
      let Y: number =
        y +
        rowNum * (values.height * config.currentScale + values.rowSpacing * config.currentScale);
      if (values?.headerTitle) {
        Y =
          y +
          rowNum * (values.height + values.rowSpacing * config.currentScale) +
          50 * config.currentScale;
      }
      finalList.push({
        data: {
          ...s,
          // justifyContent: values.justifyContent,
          isBorder: values.isBorder,
          isBorderBottom: values.isBorderBottom,
          hasIcon: values?.hasIcon,
          hasStyles: values?.hasStyles,
          isAlignLeft: values?.isAlignLeft,
          isValueLeft: values?.isValueLeft,
          isColon: values?.isColon,
        },
        name: 'unitValue',
        id: s.pointId,
        width: values.width * config.currentScale,
        height: values.height * config.currentScale,
        fontSize: 16,
        x: X,
        y: Y,
        disableAnchor: true,
        disableInput: true,
        lineWidth: 0,
        attributeList: [...attributeList, ...tableAttr],
      });
    });
  });
  if (values?.headerTitle) {
    const titleCom = Object.keys(titleConf).reduce((pre, key) => {
      if (['width', 'height'].includes(key)) {
        return { ...pre, [key]: titleConf[key] * config.currentScale };
      }
      return { ...pre, [key]: titleConf[key] };
    }, {});
    return [{ ...titleCom, x, y, text: values?.headerTitle }, ...finalList];
  }
  return [...finalList];
};

export const _getTagUnit = (values, x: number, y: number, pdata: AssemblyItemDataProps) => {
  let attributeList: object[] = [];
  if (pdata?.filterAttrIdList?.length) {
    const objAttr = _.omit(_.keyBy(pdata.attributeList, 'id'), pdata?.filterAttrIdList);
    attributeList = Object.keys(objAttr).map((item) => objAttr[item]);
  }
  const tableAttr = pdata.attributeList?.filter((item) => item.type === 'table')[0]?.columns ?? [];
  // 分组
  const groupList = _.chunk(values?.stepId, values?.colNum || 1);
  const colList: any = [];
  const finalList: object[] = [];
  // 不能使用 lodash fill方法创造空数组
  for (let index = 0; index < (values?.colNum || 1); index++) {
    colList.push([]);
  }
  groupList.forEach((itemlist) => {
    itemlist.forEach((item, index) => {
      colList[index].push(item);
    });
  });
  // 几列数据作处理
  colList.forEach((el, colNum) => {
    // 列
    // 计算点位 X， Y
    // X = x + 宽* 1 + 列间距* 1
    const X =
      x + colNum * (values.width * config.currentScale + values.colSpacing * config.currentScale);
    el.forEach((s, rowNum) => {
      let Y: number =
        y +
        rowNum * (values.height * config.currentScale + values.rowSpacing * config.currentScale);
      if (values?.headerTitle) {
        Y =
          y +
          rowNum * (values.height * config.currentScale + values.rowSpacing * config.currentScale) +
          50 * config.currentScale;
      }
      finalList.push({
        data: {
          ...s,
          borderLayout: values.borderLayout,
          chooseLayout: values.chooseLayout,
          justifyType: values.justifyType,
        },
        name: 'tagUnit',
        width: values.width * config.currentScale,
        height: values.height * config.currentScale,
        x: X,
        y: Y,
        disableAnchor: true,
        disableInput: true,
        activeTab: true,
        lineWidth: 0,
        // attributeList: [...attributeList, ...tableAttr],
      });
    });
  });
  if (values?.headerTitle) {
    const titleCom = Object.keys(titleConf).reduce((pre, key) => {
      if (['width', 'height'].includes(key)) {
        return { ...pre, [key]: titleConf[key] * config.currentScale };
      }
      return { ...pre, [key]: titleConf[key] };
    }, {});
    return [{ ...titleCom, x, y, text: values?.headerTitle }, ...finalList];
  }
  return [...finalList];
};

/**
 * 给我所有关联了台账的组件添加进度条组建
 * @param dragUnitPens
 * @returns
 */
export const _onCircleItem = (dragUnitPens) => {
  let newPens: any = [];
  dragUnitPens?.forEach((pen) => {
    if (pen?.data?.isLedger && pen?.data?.assetnum) {
      newPens = _.concat(newPens, circleItem(pen));
    } else {
      newPens.push(pen);
    }
  }, []);
  return newPens;
};
const circleItem = (pen: any) => {
  const penId = s8();
  const circleId = s8();
  return [
    { ...pen, id: penId, data: { ...pen.data, did: circleId }, isLedger: true },
    {
      id: circleId,
      isLedger: true,
      x: pen.x + pen.width,
      y: pen.y + pen.height / 4,
      width: pen.width / 2,
      height: pen.height / 2,
      data: {
        ..._.omit(pen.data, [
          'rid',
          'sid',
          'pid',
          'model',
          'deviceId',
          'deviceId_desc',
          'tagName',
          'tagName_desc',
        ]),
        value: 0,
        did: penId,
      },
      disabled: true,
      disableInput: true,
      lineWidth: 0,
      iconColor: '#808080',
      rect: {
        width: 34,
        height: 34,
      },
      name: 'processCircle',
      handelType: {
        100: { icon: String.fromCharCode(+`0xe601`), iconFamily: 'schemaform' },
        null: { icon: null, iconFamily: 'schemaform' },
      },
    },
  ];
};

export const _updateCircleData = (pens) => {
  const newPens = _.cloneDeep([...pens]);
  newPens.forEach((pen) => {
    if (pen.name === 'processCircle') {
      const findLedgerPen = pens.find((v) => v?.data?.did == pen?.data?.did);
      if (findLedgerPen) {
        pen.data = _.omit(findLedgerPen?.data ?? {}, [
          'rid',
          'model',
          'deviceId',
          'deviceId_desc',
          'tagName',
          'tagName_desc',
        ]);
      }
    }
  });
  return newPens;
};

export const _onAloneCircleItem = (pens) => {
  const delPens: any = [];
  let newPens: any = [];
  pens?.forEach((pen) => {
    if (
      !pen?.isLedger &&
      ((pen?.data?.isLedger && pen?.data?.assetnum) || pen?.data?.subDevice?.length)
    ) {
      delPens.push(pen);
      newPens = _.concat(newPens, circleItem(pen));
    } else {
      newPens.push(pen);
    }
  });
  return { newPens, delPens };
};
