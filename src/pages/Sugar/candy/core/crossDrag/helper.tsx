import _ from 'lodash';
import type { AssemblyItemDataProps } from '../assembly';
import { config } from '@/pages/Sugar/helper';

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
