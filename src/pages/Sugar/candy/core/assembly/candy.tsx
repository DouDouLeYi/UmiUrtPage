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
        dicTopology: 'getPrimitives',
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
const delayGetAssetData = {
  initialValue: {},
  staticParams: {
    modalWidth: '600px',
    emitId: 'delay-getAsset-data-9527',
    callBackOk: true,
  },
  otherParams: {
    title: '选择设备属性',
  },
  column: [
    {
      type: 'input',
      label: '设备属性值',
      id: 'ledgerField_desc',
      span: 24,
      otherAttribute: {
        hidden: true,
      },
      otherParams: {},
      defaultValue: true,
    },
    {
      type: 'select',
      label: '设备属性',
      id: 'ledgerField',
      span: 24,
      otherAttribute: {
        rules: [{ required: true, message: '请选择设备属性' }],
        noColon: true,
        emitId: 'delay-getAsset-data-9527',
        showSearch: true,
        disDesc: {
          id: 'ledgerField_desc',
          label: 'attribute_name',
        },
        overload: true, // 加载过度
      },
      optionsField: {
        cLabel: 'attribute_name',
        cValue: 'attribute',
      },
      response: {
        dicUrl: '/eam-ledger/init/initlistAsset',
        dicMethod: 'POST',
        disKey: { key: 'dataList' },
        otherParams: {},
        staticOption: [
          {
            attribute: 'description',
            attribute_name: '设备名称',
          },
          {
            attribute: 'assetnum',
            attribute_name: '设备编号',
          },
          {
            attribute: 'thirdclass_desc',
            attribute_name: '设备分类',
          },
          {
            attribute: 'manufacturer',
            attribute_name: '生产厂家',
          },
          {
            attribute: 'ccbh',
            attribute_name: '出厂编号',
          },
          {
            attribute: 'unittype',
            attribute_name: '设备型号',
          },
          {
            attribute: 'azrq',
            attribute_name: '安装日期',
          },
          {
            attribute: 'udbelong_desc',
            attribute_name: '所属场站',
          },
          {
            attribute: 'location_desc',
            attribute_name: '所属资产结构',
          },
          {
            attribute: 'parent_desc',
            attribute_name: '父级设备',
          },
          {
            attribute: 'status_desc',
            attribute_name: '设备状态',
          },
          {
            attribute: 'eq10_desc',
            attribute_name: '项目信息',
          },
          {
            attribute: 'bxdqr',
            attribute_name: '出质保日期',
          },
        ],
        echoResetFields: {
          formIds: 'ledgerField',
          resetFields: ['ledgerField', 'ledgerField_desc'],
        },
      },
      defaultValue: true,
    },
  ],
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
          isTekstkesto: true, // 是否文本框
          name: '文本框',
          initialValue: {
            device: 1,
            // ledgerField: '', // 台账字段 （预留） 属性
            // ledgerField_desc: '', // 台账字段 （预留） 属性值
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
              rightLbel: {
                label: 'rightText',
                clabel: 'ledgerField_desc',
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
              },
              otherParams: {
                showModal: {
                  modalProps: customObj,
                  resolve: {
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
                    // 编译后继续处理的函数
                    followUpFunc: {
                      emitId: 'delay-getAsset-data-9527',
                    },
                  },
                },
              },
              defaultValue: true,
              name: '设备编号',
            },
            {
              type: 'input',
              label: '设备属性值',
              id: 'ledgerField_desc',
              span: 12,
              otherAttribute: {
                placeholder: '请选择设备属性',
                rules: [{ required: true, message: '请选择设备属性' }],
                emitId: 'radio_link_emitid',
                hiddenValue: 1,
                hiddeName: 'device',
                readOnly: true,
                noColon: true,
                // bordered: false,
                suffixObj: {
                  icon: 'FormOutlined',
                  styles: {
                    color: '#1890ff',
                  },
                },
              },
              otherParams: {
                delayGetAssetDataModal: {
                  modal: delayGetAssetData,
                  emitId: 'delay-getAsset-data-9527',
                  assignKeys: ['ledgerField', 'ledgerField_desc'],
                },
                rightButton: {
                  showValue: true,
                  formId: 'properties',
                  text: '编辑',
                },
              },
              defaultValue: true,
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
              label: '显示属性',
              id: 'properties',
              span: 12,
              otherAttribute: {
                hidden: true,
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
            },
            {
              type: 'input',
              name: '自带固定id',
              label: '自带固定id',
              code: 'sid',
              id: 'sid',
              otherAttribute: {
                hidden: true,
              },
            },
            {
              type: 'input',
              name: 'text右侧展示数据',
              label: 'text右侧展示数据',
              code: 'rightText',
              id: 'rightText',
              otherAttribute: {
                hidden: true,
              },
            },
          ],
        },
      },
    ],
  },
];
