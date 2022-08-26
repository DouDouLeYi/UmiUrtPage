import { config, OPERATION_TYPE } from '@/pages/Sugar/helper';

export default () => {
  return {
    column: [
      {
        id: 'deviceName',
        type: 'input',
        label: '设备名称',
        span: 8,
        otherAttribute: {
          noColon: true,
          rules: [
            { required: true, message: '请输入设备名称' },
            { whitespace: true, message: '设备名称字段只能输入文字或者特殊符号' },
          ],
          maxLength: 50,
          otherRules: {
            isFileTempData: false, // 验证设备名称是否重复
          },
        },
        defaultValue: true,
      },
      {
        type: 'input',
        label: '位置编码',
        span: 8,
        otherAttribute: {
          rules: [
            { required: false, message: '请输入位置编码' },
            { whitespace: true, message: '位置编码字段只能输入文字或者特殊符号' },
          ],
          maxLength: 50,
          noColon: true,
        },
        id: 'locationCode',
        defaultValue: true,
      },
      ...parentComponent(),
      {
        id: 'isLedger',
        type: 'switch',
        label: '是否建立设备台账',
        span: 8,
        otherAttribute: {
          linkageChecked: true,
          valuePropName: 'checked',
          emitId: 'linkage_device_type',
          noColon: true,
          linkageValidateFields: ['deviceType'],
        },
        defaultValue: true,
      },
      {
        type: 'treeSelect',
        label: '设备分类',
        span: 8,
        otherAttribute: {
          selectable: false,
          rules: [{ required: false, message: '请选择设备分类' }],
          showSearch: true,
          emitId: 'linkage_device_type',
          linkageChecked: true,
          noColon: true,
        },
        id: 'deviceType',
        defaultValue: true,
        response: {
          getGlobal: true,
          dicUrl: 'assetList',
        },
      },
      {
        type: 'input',
        label: '设备管理id',
        otherAttribute: {
          noColon: true,
          hidden: true,
        },
        id: 'rid',
        defaultValue: true,
      },
      {
        type: 'input',
        label: '自带固定id',
        id: 'sid',
        otherAttribute: {
          noColon: true,
          hidden: true,
        },
        defaultValue: true,
      },
      {
        type: 'input',
        label: '父级id',
        id: 'pid',
        otherAttribute: {
          noColon: true,
          hidden: true,
        },
        defaultValue: true,
      },
      {
        type: 'table',
        id: 'subDevice',
        label: '',
        span: 24,
        hideAction: true,
        response: {},
        otherAttribute: {},
        otherTableAttribute: {
          // hideOperationCol: true,
        },
        columns: [
          {
            type: 'treeSelect',
            label: '设备分类',
            name: '设备分类',
            width: 200,
            otherAttribute: {
              selectable: true,
              rules: [{ required: true, message: '请选择设备分类' }],
              showSearch: true,
            },
            id: 'deviceType',
            code: 'deviceType',
            defaultValue: true,
            response: {
              getGlobal: true,
              dicUrl: 'assetList',
            },
          },
          {
            type: 'input',
            id: 'deviceName',
            code: 'deviceName',
            label: '设备名称',
            name: '设备名称',
            defaultValue: true,
            otherAttribute: {
              rules: [{ required: true, message: '请输入设备名称' }],
            },
            width: 100,
          },
          {
            name: '位置编码',
            code: 'locationCode',
            id: 'locationCode',
            label: '位置编码',
            type: 'input',
            otherAttribute: {
              rules: [{ required: true, message: '请输入位置编码' }],
            },
            width: 100,
          },
          {
            type: 'inputNumber',
            name: '数量',
            label: '数量',
            code: 'number',
            id: 'number',
            otherAttribute: {
              rules: [{ required: true, message: '请输入数量' }],
              precision: 0,
              min: 1,
            },
            width: 100,
          },
        ],
      },
    ],
    otherParams: {
      title: '组件',
      isTitleNode: true,
    },
  };
};

// 父级id
export const parentComponent = () => {
  return [OPERATION_TYPE.PRIMITIVES].includes(config?.operationType)
    ? []
    : [
        {
          type: 'input',
          label: '父级组件',
          id: 'pDeviceName',
          span: 8,
          otherAttribute: {
            size: 'small',
            noColon: true,
            readonly: true,
            unitShow: true,
            allowClear: true,
            resetFields: ['pDeviceName', 'pid'],
          },
          otherParams: {
            parentModal: {
              emitId: 'select-parent-3412',
              modalProps: {
                column: [
                  {
                    type: 'trCanvas',
                    id: 'trCanvas',
                    label: '',
                    span: 6,
                    pens: [],
                    canvasOptions: {},
                    otherAttribute: {
                      emitId: 'select-parent-3412',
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
                      dicTopology: 'selectParent',
                      otherParams: {
                        memberType: 'PRIMITIVES',
                      },
                      staticParams: {
                        handleFunction: 'description',
                      },
                    },
                    otherAttribute: {
                      emitId: 'select-parent-3412',
                      globalHide: true,
                      reviseSpan: true, // 特殊处理
                      TRCanvas_highlight: true, // 是否开启切换画笔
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
                  emitId: 'select-parent-3412',
                  isFooter: false,
                  callBackOk: true,
                },
                otherParams: {
                  title: '选择组件',
                },
              },
            },
          },
        },
        {
          type: 'input',
          label: '父级组件',
          id: 'pid',
          span: 8,
          otherAttribute: {
            size: 'small',
            noColon: true,
            readonly: true,
            hidden: true,
          },
        },
      ];
};
