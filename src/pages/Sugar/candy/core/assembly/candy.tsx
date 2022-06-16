import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { s8 } from '@topology/core';

const emitId = s8();
const customObj = {
  column: [
    {
      type: 'trCanvas',
      id: 'trCanvas',
      label: '',
      span: 6,
      pens: [],
      canvasOptions: {},
      otherAttribute: {
        emitId: emitId,
      },
    },
    {
      type: 'table',
      id: 'canvasTable',
      label: '',
      span: 18,
      operation: 'partition',
      hideAction: true,
      response: {
        dicUrl: '/bff-eam/combination/allMemberList',
        dicMethod: 'POST',
        dicTopology: true,
        otherParams: {
          memberType: 'PRIMITIVES',
        },
        staticParams: {
          handleFunction: 'description',
        },
      },
      otherAttribute: {
        emitId: emitId,
        globalHide: true,
        reviseSpan: true, // 特殊处理
        changePens: true, // 是否开启切换画笔
      },
      otherTableAttribute: {
        hideOperationCol: true,
        hideAction: true,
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
          name: '操作',
          code: 'active',
          type: 'button',
          label: '操作',
          otherAttribute: {
            callBackOk: true,
          },
          id: 'active',
          defaultValue: true,
          width: 100,
        },
      ],
    },
  ],
  initialValue: {
    canvasTable: [],
  },
  staticParams: {
    modalWidth: '1000px',
    emitId: emitId,
    isFooter: false,
    callBackOk: true,
  },
  otherParams: {
    title: '选择组件',
  },
};
export default [
  {
    name: '常用组件',
    expand: true,
    list: [
      {
        name: '文本框',
        icon: 'icon-text',
        memberType: OPERATION_TYPE.UNIT,
        data: {
          text: '天润',
          rect: {
            width: 160,
            height: 30,
          },
          noPrimitives: true,
          name: '文本框',
          initialValue: {
            device: 1,
            ledgerField: 'description', // 台账字段 （预留） 属性
            ledgerField_desc: '设备名称', // 台账字段 （预留） 属性值
          },
          staticParams: {
            markerText: {
              label: 'device',
              valueObj: {
                1: {
                  label: 'deviceName',
                },
                2: {
                  label: 'linkedDevice',
                },
              },
            },
          },
          attributeList: [
            {
              span: 24,
              id: 'device',
              type: 'radio',
              label: '',
              otherAttribute: {
                emitId: 'radio_link_emitid',
              },
              options: [
                {
                  label: '固定',
                  value: 1,
                },
                {
                  label: '动态',
                  value: 2,
                },
              ],
            },
            {
              type: 'input',
              label: '设备名称',
              id: 'deviceName',
              span: 24,
              otherAttribute: {
                rules: [
                  { required: true, message: '请输入设备名称' },
                  { whitespace: true, message: '设备名称只能输入文字或者特殊符号' },
                ],
                maxLength: 50,
                emitId: 'radio_link_emitid',
                hiddenValue: 2,
                hiddeName: 'device',
                noColon: true,
              },
              defaultValue: true,
            },
            {
              type: 'input',
              label: '关联组件',
              id: 'linkedDevice',
              span: 12,
              otherAttribute: {
                placeholder: '请选择关联组件',
                rules: [{ required: true, message: '请选择关联组件' }],
                size: 'small',
                emitId: 'radio_link_emitid',
                hiddenValue: 1,
                readOnly: true,
                hiddeName: 'device',
                noColon: true,
                // suffixObj: {
                //   icon: 'CaretDownOutlined',
                //   styles: {
                //     color: '#ACB1C1',
                //   },
                // },
              },
              otherParams: {
                showModal: customObj,
                compile: {
                  callBackIds: [
                    {
                      clabel: 'linkedDevice',
                      cvalue: 'deviceName',
                    },
                    {
                      clabel: 'properties',
                      cvalue: 'deviceType',
                    },
                    {
                      clabel: 'relId',
                      cvalue: 'rid',
                    },
                  ],
                  publicArray: 'assetList',
                  publicKey: 'deviceType',
                  publicEscapeArray: [
                    {
                      clabel: 'properties_desc',
                      cvalue: 'title',
                    },
                  ],
                },
              },
              defaultValue: true,
              name: '设备编号',
            },
            {
              type: 'input',
              label: '设备属性',
              id: 'ledgerField',
              span: 12,
              otherAttribute: {
                hidden: true,
              },
              otherParams: {},
              defaultValue: true,
            },
            {
              type: 'input',
              label: '设备属性值',
              id: 'ledgerField_desc',
              span: 12,
              otherAttribute: {
                placeholder: '-',
                rules: [{ required: false, message: '-' }],
                emitId: 'radio_link_emitid',
                hiddenValue: 1,
                hiddeName: 'device',
                readOnly: true,
                noColon: true,
                bordered: false,
              },
              otherParams: {},
              defaultValue: true,
            },
            {
              type: 'input',
              label: '显示属性',
              id: 'properties',
              span: 12,
              otherAttribute: {
                hidden: true,
                noColon: true,
                placeholder: '请选择显示属性',
              },
              otherParams: {},
              defaultValue: true,
            },
            {
              type: 'input',
              label: '显示属性',
              id: 'properties_desc',
              span: 12,
              otherAttribute: {
                hidden: true,
                placeholder: '-',
                rules: [{ required: false, message: '-' }],
                emitId: 'radio_link_emitid',
                hiddenValue: 1,
                hiddeName: 'device',
                readOnly: true,
                noColon: true,
                bordered: false,
              },
              otherParams: {},
              defaultValue: true,
            },
            {
              type: 'input',
              label: '关联组件id',
              id: 'relId',
              span: 12,
              otherAttribute: {
                hidden: true,
              },
              otherParams: {},
              defaultValue: true,
            },
          ],
        },
      },
    ],
  },
];
