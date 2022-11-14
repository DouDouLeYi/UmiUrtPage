import { commonAttr } from '@/pages/Sugar/candy/core/assembly/helper';
// import { config } from '@/pages/Sugar/helper';

// 处理拖拽单元
export default (pens = [], initState = false) => {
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
        tabs: drapunitTabs(pens, initState),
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
      modalWidth: '1500px',
      emitId: 'drap-unit-18746',
      // isFooter: false,
      callBackOk: true,
    },
    otherParams: {
      title: '编辑“Svg”组件',
      isTitleNode: true,
      // errorMessage: '请完善IOT关联信息!',
    },
  };
};
/**
 * @description: 当前页面有那些设备编码
 * @param {*} arr
 * @return {*}
 */
export const getLocationCodes = (arr) => {
  const locationCodes: any = [];
  arr?.forEach((pen) => {
    if (pen?.data?.locationCode) {
      locationCodes.push(pen?.data?.locationCode);
    }
    if (pen?.data?.subDevice?.length) {
      pen?.data?.subDevice?.forEach((v) => {
        if (v?.data?.locationCode) {
          locationCodes.push(pen?.data?.locationCode);
        }
      });
    }
  });
  return locationCodes;
};
const drapunitTabs = (pens: any[] = [], initState = false) => {
  // const deepPens: any = config?.topology?.data()?.pens;
  // const acPens = config?.topology?.store?.active ?? [];
  // const acLocationCodes = getLocationCodes(acPens);
  // let locationCodes = getLocationCodes(deepPens);
  // locationCodes = locationCodes?.filter((v) => {
  //   return !acLocationCodes.includes(v);
  // });
  const locationCodes = [];
  return [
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
                    label: 'locationName', // 位置名称
                    value: 'locationName',
                    cValue: 'deviceName',
                    type: 'otherDefault',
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
                    label: 'description',
                    value: 'description',
                    defaultValue: '关联设备',
                  },
                  {
                    label: 'assetnum',
                    value: 'assetnum',
                  },
                  {
                    label: 'subDevice',
                    value: 'subDevice',
                    type: 'subDevice',
                  },
                  {
                    label: 'isUpdate',
                    value: 'isUpdate',
                    type: 'initState',
                    default: initState ? '1' : undefined,
                  },
                  {
                    label: 'pDeviceName',
                    value: 'pDeviceName',
                  },
                  {
                    label: 'pid',
                    value: 'pid',
                  },
                ],
              },
            },
            otherAttribute: {
              emitId: 'drap-unit-18746',
              globalHide: true,
              reviseSpan: true, // span特殊处理
              TRCanvas_highlight: true, // 画笔高亮
              tableHeaderStyls: 'device_information',
              initState,
            },
            otherTableAttribute: {
              hideOperationCol: true,
              hideAction: true,
              pens: pens.filter((pen) => !['文本框', 'line'].includes(pen.name)),
            },
            columns: [
              {
                name: '设备名称',
                code: 'deviceName',
                type: 'trInput',
                label: '设备名称',
                otherAttribute: {
                  rules: [{ required: true, message: '请输入设备名称' }],
                  setFixedFields: [
                    {
                      id: 'isUpdate',
                      value: '0',
                    },
                  ],
                },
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
              },
              {
                type: 'text',
                name: '设备分类',
                label: '设备分类',
                code: 'deviceType_desc',
                id: 'deviceType_desc',
                otherAttribute: {},
                width: 120,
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
                width: 120,
              },
              {
                // type: 'text',
                type: 'trInput',
                label: '位置编码',
                id: 'locationCode',
                name: '位置编码',
                code: 'locationCode',
                defaultValue: true,
                otherAttribute: {
                  rules: [{ required: false, message: '请输入位置编码' }],
                  setFixedFields: [
                    {
                      id: 'isUpdate',
                      value: '1',
                    },
                  ],
                  // otherRules: {
                  //   turnOn: true,
                  //   repeatList: locationCodes,
                  //   errorMessage: '位置编码重复',
                  // },
                },
                width: 130,
              },
              {
                type: 'trInput',
                label: '位置名称',
                name: '位置名称',
                id: 'locationName',
                code: 'locationName',
                defaultValue: true,
                otherAttribute: {
                  rules: [{ required: true, message: '请输入位置名称' }],
                },
                width: 130,
              },
              {
                type: 'text',
                label: '是否修改',
                name: '是否修改',
                id: 'isUpdate',
                code: 'isUpdate',
                otherAttribute: {
                  hidden: true,
                },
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
                type: 'trInput',
                label: '父级组件',
                name: '父级组件',
                code: 'pDeviceName',
                id: 'pDeviceName',
                span: 8,
                width: 120,
                otherAttribute: {
                  size: 'small',
                  noColon: true,
                  readonly: true,
                  unitShow: true,
                  allowClear: true,
                  resetFields: ['pDeviceName', 'pid'],
                },
                otherParams: {
                  onClickType: 'selectParent',
                },
              },
              {
                type: 'text',
                label: '父级组件',
                id: 'pid',
                span: 8,
                otherAttribute: {
                  hidden: true,
                },
              },
              {
                id: 'action',
                code: 'action',
                type: 'buttons',
                name: '操作',
                label: '操作',
                width: 200,
                otherAttribute: {
                  buttons: [
                    {
                      label: '关联设备',
                      key: 'description',
                      otherAttribute: {
                        type: 'dragUnit',
                        id: 'description',
                        styles: {
                          color: '#1890ff',
                        },
                        checkStyle: {
                          color: '#1890ff',
                        },
                        defaultClassName: 'a_button_ellipsis',
                        otherParams: {
                          onClickType: 'selectLocation',
                          modalProps: {
                            modal: selectLocation,
                            emitId: 'drap-unit-18746',
                          },
                        },
                      },
                    },
                    {
                      label: '关联子级设备',
                      key: 'subDescription',
                      otherAttribute: {
                        type: 'dragUnit',
                        id: 'subDevice',
                        styles: {
                          color: '#1890ff',
                        },
                        checkStyle: {
                          color: '#1890ff',
                        },
                        valueType: 'subDevice',
                        defaultClassName: 'a_button_ellipsis',
                        otherParams: {
                          onClickType: 'assSubDevices',
                          modalProps: {
                            modal: assSubDevices(locationCodes, initState),
                            emitId: 'drap-unit-18746',
                          },
                        },
                      },
                    },
                  ],
                },
              },
              {
                id: 'description',
                code: 'description',
                type: 'button',
                name: '操作',
                label: '操作',
                otherAttribute: {
                  hidden: true,
                },
              },
            ],
          },
        ],
        initialValue: {
          device_information: [],
        },
        staticParams: {
          modalWidth: '1500px',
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
              pens: pens.filter((pen) => !['文本框', 'line'].includes(pen.name)),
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
};
// 关联设备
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
      id: 'description',
      span: 24,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'select',
      label: '关联设备',
      id: 'assetnum',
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
              id: 'description',
              label: 'description',
            },
            {
              id: 'assetnum',
              label: 'assetnum',
            },
          ],
        },
      },
      optionsField: {
        cLabel: 'description',
        cValue: 'assetnum',
      },
      response: {
        getGlobal: 'getAssetByThirdclass',
      },
      defaultValue: true,
    },
  ],
};

// 关联子设备
export const selectSubDevice = {
  initialValue: {},
  staticParams: {
    modalWidth: '600px',
    emitId: 'drap-unit-18746',
    callBackOk: true,
  },
  otherParams: {
    title: '选择关联子设备',
    isTitleNode: true,
  },
  column: [
    {
      type: 'input',
      label: '设备关联设备值',
      id: 'subDescription',
      span: 24,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'select',
      label: '关联子设备',
      id: 'subAssetnum',
      span: 24,
      otherAttribute: {
        placeholder: '关联子设备',
        rules: [{ required: false, message: '请选择关联子设备' }],
        noColon: true,
        emitId: 'drap-unit-18746',
        showSearch: true,
        overload: true, // 加载过度
        disDesc: {
          isArray: true,
          disDescArray: [
            {
              id: 'subDescription',
              label: 'description',
            },
            {
              id: 'subAssetnum',
              label: 'assetnum',
            },
          ],
        },
      },
      optionsField: {
        cLabel: 'description',
        cValue: 'assetnum',
      },
      response: {
        getGlobal: 'getAssetPercentageByDeptNum',
      },
      defaultValue: true,
    },
  ],
};

// 关联子设备
const assSubDevices = (locationCodes, initState = false) => {
  return {
    initialValue: {},
    staticParams: {
      modalWidth: '1500px',
      emitId: 'drap-unit-18746',
      callBackOk: true,
    },
    otherParams: {
      title: '关联子设备',
      isTitleNode: true,
    },
    column: [
      {
        type: 'input',
        label: '设备名称',
        id: 'deviceName',
        span: 12,
        otherAttribute: { reviseSpan: true },
        disabled: true,
      },
      {
        type: 'switch',
        label: '是否建立设备台账',
        id: 'isLedger',
        span: 12,
        otherAttribute: { reviseSpan: true, valuePropName: 'checked' },
        disabled: true,
      },
      {
        type: 'input',
        label: '位置编码',
        id: 'locationCode',
        otherAttribute: { reviseSpan: true },
        span: 12,
        disabled: true,
      },
      {
        type: 'input',
        label: '设备分类',
        id: 'deviceType_desc',
        span: 12,
        otherAttribute: { reviseSpan: true },
        disabled: true,
      },
      {
        type: 'table',
        id: 'subDevice',
        label: '',
        span: 24,
        operation: 'partition',
        hideAction: true,
        otherAttribute: {
          emitId: 'drap-unit-18746',
          globalHide: true,
          tableHeaderStyls: initState ? 'subDevice' : '',
        },
        otherTableAttribute: {
          hideOperationCol: true,
          hideAction: true,
        },
        columns: [
          {
            type: initState ? 'trInput' : 'text',
            label: '位置编码',
            id: 'locationCode',
            name: '位置编码',
            code: 'locationCode',
            defaultValue: true,
            otherAttribute: {
              rules: [{ required: true, message: '请输入位置编码' }],
              setFixedFields: [
                {
                  id: 'isUpdate',
                  value: '1',
                },
              ],
              // otherRules: {
              //   turnOn: true,
              //   repeatList: locationCodes,
              //   errorMessage: '位置编码重复',
              // },
            },
            width: 120,
            disabled: true,
          },
          {
            type: 'text',
            label: '是否修改',
            name: '是否修改',
            id: 'isUpdate',
            code: 'isUpdate',
            otherAttribute: {
              hidden: true,
            },
          },
          {
            type: initState ? 'trInput' : 'text',
            label: '位置名称',
            name: '位置名称',
            id: 'locationName',
            code: 'locationName',
            defaultValue: true,
            otherAttribute: {
              rules: [{ required: true, message: '请输入位置名称' }],
            },
            width: 120,
            disabled: true,
          },
          {
            type: initState ? 'trInput' : 'text',
            name: '设备名称',
            code: 'deviceName',
            label: '设备名称',
            otherAttribute: {
              rules: [{ required: true, message: '请输入设备名称' }],
              setFixedFields: [
                {
                  id: 'isUpdate',
                  value: '0',
                },
              ],
            },
            id: 'deviceName',
            width: 120,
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
          },
          {
            type: 'text',
            name: '设备分类',
            label: '设备分类',
            code: 'deviceType_desc',
            id: 'deviceType_desc',
            otherAttribute: {},
            width: 120,
          },
          {
            type: 'text',
            name: '子设备编号',
            label: '子设备编号',
            code: 'subAssetnum',
            id: 'subAssetnum',
            otherAttribute: {
              hidden: true,
            },
            width: 120,
          },
          {
            id: 'action',
            code: 'action',
            type: 'buttons',
            name: '操作',
            label: '操作',
            otherAttribute: {
              buttons: [
                {
                  label: '关联子设备',
                  key: 'subDescription',
                  otherAttribute: {
                    type: 'dragUnit',
                    id: 'subDescription',
                    styles: {
                      color: '#1890ff',
                    },
                    checkStyle: {
                      color: '#1890ff',
                    },
                    otherParams: {
                      onClickType: 'selectSubDevices',
                      modalProps: {
                        modal: selectSubDevice,
                        emitId: 'drap-unit-18746',
                      },
                    },
                  },
                },
              ],
            },
          },
          {
            id: 'subDescription',
            code: 'subDescription',
            type: 'text',
            name: '子设备',
            label: '子设备',
            otherAttribute: {
              hidden: true,
            },
          },
        ],
      },
    ],
  };
};

export const selectParentModel = (pens: any[] = []) => {
  return {
    column: [
      {
        type: 'trCanvas',
        id: 'trCanvas',
        label: '',
        span: 6,
        pens: pens,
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
        haSearch: true,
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
    staticParams: {
      modalWidth: '1000px',
      emitId: 'select-parent-3412',
      isFooter: false,
      callBackOk: true,
    },
    otherParams: {
      title: '选择组件',
    },
  };
};
