import _ from 'lodash';
import type { AssemblyItemDataProps } from '../assembly';
import { config } from '@/pages/Sugar/helper';
import { commonAttr } from '@/pages/Sugar/candy/core/assembly/helper';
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

// 处理拖拽单元
export function _onDragUnit(pens = []) {
  return {
    column: [
      {
        type: 'trCanvas',
        id: 'unitCanvas',
        label: '',
        span: 6,
        pens: pens,
        canvasOptions: {},
        otherAttribute: {
          emitId: 'drap-unit-18746',
        },
      },
      {
        type: 'tabs',
        id: 'drapUnitTabs',
        label: '',
        span: 18,
        initKey: 'DEVICE_INFORMATION',
        tabs: drapunitTabs(pens),
        otherAttribute: {
          reviseSpan: true, // span特殊处理
          emitId: 'drap-unit-18746',
        },
      },
    ],
    initialValue: {
      IOT_asocio: [],
    },
    staticParams: {
      modalWidth: '1000px',
      emitId: 'drap-unit-18746',
      // isFooter: false,
      callBackOk: true,
    },
    otherParams: {
      title: '编辑“Svg”组件',
      isTitleNode: true,
      errorMessage: '请完善IOT关联信息!',
    },
  };
}

const drapunitTabs = (pens = []) => [
  {
    tab: '设备信息',
    key: 'DEVICE_INFORMATION',
    formComponent: {
      columns: [
        {
          type: 'table',
          id: 'device_information',
          label: '',
          span: 24,
          operation: 'partition',
          hideAction: true,
          response: {
            dicTopology: 'drapUnit',
            otherParams: {
              memberType: 'PRIMITIVES',
            },
            staticParams: {
              handleFunction: 'drapUnitList',
              compileList: [
                {
                  label: 'locationCode', // 位置编码
                  value: 'locationCode',
                },
                {
                  label: 'isLedger', // 是建立台账
                  value: 'isLedger',
                  defaultValue: false,
                },
                {
                  label: 'deviceName',
                  value: 'deviceName',
                },
                {
                  label: 'deviceType',
                  value: 'deviceType',
                },
                {
                  label: 'rid',
                  value: 'rid',
                },
                {
                  label: 'deviceType_desc',
                  value: 'deviceType',
                  type: 'onAssetList',
                },
                {
                  label: 'location_desc',
                  value: 'location_desc',
                },
                {
                  label: 'location',
                  value: 'location',
                },
              ],
            },
          },
          otherAttribute: {
            emitId: 'drap-unit-18746',
            globalHide: true,
            reviseSpan: true, // span特殊处理
            TRCanvas_highlight: true, // 是否开启切换画笔
          },
          otherTableAttribute: {
            hideOperationCol: true,
            hideAction: true,
            pens: pens,
          },
          columns: [
            {
              type: 'text',
              label: '位置编码',
              id: 'locationCode',
              name: '位置编码',
              code: 'locationCode',
              defaultValue: true,
              otherAttribute: {},
              width: 100,
            },
            {
              type: 'text',
              typeFake: 'switch',
              formContext: 'preview',
              label: '是否建立设备台账',
              id: 'isLedger',
              name: '是否建立设备台账',
              code: 'isLedger',
              defaultValue: true,
              otherAttribute: {},
              width: 100,
            },
            {
              name: '设备名称',
              code: 'deviceName',
              type: 'text',
              label: '设备名称',
              otherAttribute: {},
              id: 'deviceName',
              width: 100,
            },
            {
              type: 'text',
              name: '设备分类',
              label: '设备分类',
              code: 'deviceType',
              id: 'deviceType',
              otherAttribute: {
                hidden: true,
              },
              width: 100,
            },
            {
              type: 'text',
              name: '设备分类',
              label: '设备分类',
              code: 'deviceType_desc',
              id: 'deviceType_desc',
              otherAttribute: {},
              width: 100,
            },
            {
              type: 'text',
              name: '关联组件rid',
              label: '关联组件rid',
              code: 'relId',
              id: 'relId',
              otherAttribute: {
                hidden: true,
              },
              width: 100,
            },
            {
              type: 'text',
              name: '关联组件rid',
              label: '关联组件rid',
              code: 'relId',
              id: 'relId',
              otherAttribute: {
                hidden: true,
              },
              width: 100,
            },
            {
              id: 'location',
              code: 'location',
              type: 'input',
              name: '操作',
              label: '操作',
              otherAttribute: {
                hidden: true,
              },
            },
            {
              id: 'assetnum',
              code: 'assetnum',
              type: 'input',
              name: '设备编号',
              label: '设备编号',
              otherAttribute: {
                hidden: true,
              },
            },
            {
              id: 'location_desc',
              code: 'location_desc',
              type: 'trInput',
              name: '操作',
              label: '操作',
              otherAttribute: {
                placeholder: '关联设备',
                emitId: 'drap-unit-18746',
                readOnly: true,
                noColon: true,
                bordered: false,
                suffixObj: {
                  icon: 'FormOutlined',
                  styles: {
                    color: '#1890ff',
                  },
                },
              },
              otherParams: {
                onClickType: 'selectLocation',
                modalProps: {
                  modal: selectLocation,
                  emitId: 'drap-unit-18746',
                  assignKeys: ['location', 'location_desc'],
                },
                rightButton: {
                  showValue: true,
                  formId: 'properties',
                  text: '编辑',
                },
              },
              defaultValue: true,
              width: 100,
            },
          ],
        },
      ],
      initialValue: {
        device_information: [],
      },
      staticParams: {
        modalWidth: '1000px',
        emitId: 'drap-unit-18746',
        callBackOk: true,
      },
      otherParams: {
        title: '单元配置',
      },
      span: 24,
    },
  },
  {
    tab: 'IOT关联',
    key: 'IOT_ASOCIO',
    formComponent: {
      columns: [
        {
          type: 'table',
          id: 'IOT_asocio',
          label: '',
          span: 24,
          operation: 'partition',
          hideAction: true,
          response: {
            dicTopology: 'drapUnit',
            otherParams: {
              memberType: 'PRIMITIVES',
            },
            staticParams: {
              handleFunction: 'drapUnitList',
              compileList: [
                {
                  label: 'tagName',
                  value: 'tagName',
                },
                {
                  label: 'deviceId',
                  value: 'deviceId',
                },
                {
                  label: 'defaultValue',
                  value: 'defaultValue',
                  defaultValue: '1',
                },
              ],
            },
          },
          otherAttribute: {
            emitId: 'drap-unit-18746',
            globalHide: true,
            reviseSpan: true, // 特殊处理
            TRCanvas_highlight: true, // 是否开启切换画笔
            customRules: 'iot',
          },
          otherTableAttribute: {
            hideOperationCol: true,
            hideAction: true,
            pens: pens,
          },
          columns: [
            ...commonAttr(
              { name: '设备', placeholder: '请选择设备' },
              { name: '测点', placeholder: '请选择测点' },
            ),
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
      span: 24,
    },
  },
];

export const selectLocation = {
  initialValue: {},
  staticParams: {
    modalWidth: '600px',
    emitId: 'drap-unit-18746',
    callBackOk: true,
  },
  otherParams: {
    title: '选择关联设备',
    isTitleNode: true,
  },
  column: [
    {
      type: 'input',
      label: '设备关联设备值',
      id: 'location_desc',
      span: 24,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '关联设备编号',
      id: 'assetnum',
      span: 24,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'select',
      label: '关联设备',
      id: 'location',
      span: 24,
      otherAttribute: {
        placeholder: '关联设备',
        rules: [{ required: false, message: '请选择关联设备' }],
        noColon: true,
        emitId: 'drap-unit-18746',
        showSearch: true,
        overload: true, // 加载过度
        disDesc: {
          isArray: true,
          disDescArray: [
            {
              id: 'location_desc',
              label: 'location_desc',
            },
            {
              id: 'assetnum',
              label: 'assetnum',
            },
          ],
        },
      },
      optionsField: {
        cLabel: 'location_desc',
        cValue: 'location',
      },
      response: {
        getGlobal: 'getAssetByThirdclass',
        echoResetFields: {
          formIds: 'location',
          resetFields: ['location', 'location_desc'],
        },
      },
      defaultValue: true,
    },
  ],
};

export const _onCircleItem = (dragUnitPens, isLedger = true) => {
  if (isLedger) {
    return dragUnitPens.reduce((pre, acc) => {
      if (acc?.data?.isLedger && acc?.data?.location) {
        return [...pre, ...circleItem(acc, isLedger)]; //circleItem(acc)
      }
      return [...pre, acc];
    }, []);
  } else {
    return dragUnitPens.reduce((pre, acc) => {
      if (acc?.isUnit && !acc?.isLedger && acc?.data?.isLedger) {
        return [...pre, ...circleItem(acc, isLedger)]; //circleItem(acc)
      }
      return [...pre, acc];
    }, []);
  }
};
const circleItem = (pen: any, isLedger = true) => {
  const penId = s8();
  const circleId = s8();
  return [
    { ...pen, id: penId, data: { ...pen.data, did: circleId }, isLedger: isLedger },
    {
      id: circleId,
      isLedger: isLedger,
      x: pen.x,
      y: pen.y + pen.height,
      width: 34,
      height: 34,
      data: {
        ..._.omit(pen.data, ['isLedger', 'rid']),
        value: 0,
        did: penId,
      },
      disabled: true,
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
