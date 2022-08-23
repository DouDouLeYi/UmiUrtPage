import _ from 'lodash';
import { s8 } from '@topology/core';

interface toolsHelperProps {
  name: string[];
  iconName: string[];
  iconUni: string[];
  type: string[];
}

export const toolsHelper: toolsHelperProps = {
  name: [
    '电压互感器',
    '保险开关',
    '接地开关-断开',
    '接地开关-闭合',
    '刀闸-断开',
    '刀闸-闭合',
    '手车式断路器-断开',
    '手车式断路器-闭合',
    '固定式断路器-断开',
    '固定式断路器-闭合',
    '避雷器',
    '变压器',
    '放电间隔',
    '隔离手车-开位',
    '隔离手车-合位',
    '电容器',
    '电抗器',
    '接地变',
    '电压互感器',
    'SVG',
    '避雷器2',
    '告警',
    '主变1',
    '主变2',
    '有载调压变压器上',
    '有载调压变压器下',
  ],
  iconName: [
    'icondianyahuganqi',
    'iconbaoxiankaiguan',
    'iconjiedikaiguan-duankai',
    'iconjiedikaiguan-bihe',
    'icondaozha-duankai',
    'icondaozha-bihe',
    'iconshoucheshiduanluqi-duankai',
    'iconshoucheshiduanluqi-bihe',
    'icongudingshiduanluqi-duankai',
    'icongudingshiduanluqi-bihe',
    'iconbileiqi',
    'iconbianyaqi',
    'iconfangdianjiange',
    'icongelishouche-kaiwei',
    'icongelishouche-hewei',
    'icondianrongqi',
    'icondiankangqi',
    'iconjiedibian',
    'icondianyahuganqi2',
    'iconSVG',
    'iconbileiqi2',
    'icongaojing',
    'iconzhubian1',
    'iconzhubian2',
    'iconyouzaitiaoyabianyaqishang',
    'iconyouzaitiaoyabianyaqixia',
  ],
  iconUni: [
    '\ue801',
    '\ue815',
    '\ue808',
    '\ue809',
    '\ue810',
    '\ue811',
    '\ue806',
    '\ue807',
    '\ue804',
    '\ue805',
    '\ue802',
    '\ue803',
    '\ue816',
    '\ue817',
    '\ue818',
    '\ue819',
    '\ue820',
    '\ue821',
    '\ue822',
    '\ue823',
    '\ue824',
    '\ue825',
    '\ue826',
    '\ue827',
    '\ue640',
    '\ue641',
  ],
  type: ['images', 'byq'],
};

/**
 * @description: 公用配置
 * tabel 中 name & code  单独表单中 label & value
 * src/pages/Sugar/candy/components/index.tsx:有特殊处理
 */
export const commonAttr = (device: Record<string, any> = {}, tag: Record<string, any> = {}) => {
  const emitId = `linkage-${s8()}`;
  return [
    {
      name: device?.name ?? '设备编号',
      label: device?.name ?? '设备编号',
      code: 'deviceId',
      id: 'deviceId',
      isDraw: true,
      type: 'select',
      otherAttribute: {
        allowClear: true,
        rules: [{ required: false, message: device?.placeholder ?? '请选择设备编号' }],
        size: 'small',
        showSearch: true,
        disDesc: {
          isArray: true,
          disDescArray: [
            {
              id: 'model',
              label: 'model',
            },
            {
              id: 'deviceId_desc',
              label: 'deviceName',
            },
          ],
        },
        linkageSelect: {
          emitId: emitId,
          type: 'driving',
          linkageKey: 'tagName',
        },
        emitId: emitId,
        linkageChecked: true,
        linkageValidateFields: ['tagName'],
        ...(device?.otherAttribute ?? {}),
      },
      response: {
        getGlobal: true,
        dicUrl: 'listDataInfoLine',
      },
      optionsField: {
        cLabel: 'deviceName',
        cValue: 'deviceNum',
      },
    },
    {
      name: '设备编号值',
      label: '设备编号值',
      code: 'deviceId_desc',
      id: 'deviceId_desc',
      type: 'input',
      otherAttribute: {
        hidden: true,
      },
    },
    {
      name: tag?.name ?? '点位名称',
      label: tag?.name ?? '点位名称',
      code: 'tagName',
      id: 'tagName',
      isDraw: true,
      type: 'select',
      otherAttribute: {
        allowClear: true,
        rules: [{ required: false, message: tag?.placeholder ?? '请选择点位名称' }],
        showSearch: true,
        disDesc: {
          id: 'tagName_desc',
          label: 'labelName',
        },
        linkageSelect: {
          emitId: emitId,
          type: 'passive',
        },
        emitId: emitId,
        linkageChecked: true,
        ...(tag?.otherAttribute ?? {}),
      },
      optionsField: {
        cLabel: 'labelName',
        cValue: 'label',
      },
      response: {},
    },
    {
      name: '点位名称值',
      label: '点位名称值',
      code: 'tagName_desc',
      id: 'tagName_desc',
      type: 'input',
      otherAttribute: {
        hidden: true,
      },
    },
    {
      name: '模型',
      label: '模型',
      code: 'model',
      id: 'model',
      isDraw: true,
      type: 'input',
      otherAttribute: {
        hidden: true,
      },
    },
  ];
};
/**
 * 对齐方式list
 */
export const justifyContentOptions = [
  {
    label: '左对齐',
    value: 'start',
  },
  {
    label: '居中对齐',
    value: 'center',
  },
  {
    label: '两边对齐',
    value: 'space-between',
  },
];
/**
 * 选择边框
 */
export const borderLayoutOptions = [
  {
    label: '下边框',
    value: 'bottomBordor',
  },
  {
    label: '上边框',
    value: 'topBordor',
  },
  {
    label: '边框',
    value: 'bordor',
  },
];
/**
 * 列表组布局options
 */
export const layoutOptions = [
  {
    label: '点位：数值 单位',
    value: 'tag_:_value_unit',
  },
  {
    label: '数值 单位',
    value: 'value_unit',
  },
  {
    label: '单位 数值',
    value: 'unit_value',
  },
];

// 父级id
export const parentComponent = [
  {
    type: 'input',
    label: '父级组件',
    id: 'pDeviceName',
    span: 8,
    otherAttribute: {
      size: 'small',
      noColon: true,
      readonly: true,
      hidden: true,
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

// 图元布局
export const primitivesLayout = {
  attributeList: [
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
    ...parentComponent,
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
};
