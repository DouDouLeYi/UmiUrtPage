import { s8 } from '@topology/core';
import ControlHandle_local from '@/assets/img/Sugar/ControlHandle_local.png';
import ControlHandle_remote from '@/assets/img/Sugar/ControlHandle_remote.png';
import DeviceStatus_Green from '@/assets/img/Sugar/DeviceStatus_Green.png';
import DeviceStatus_Red from '@/assets/img/Sugar/DeviceStatus_Red.png';
import { commonAttr, justifyContentOptions } from './helper';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';

export default [
  {
    name: '分图选择框',
    icon: 'icon-select',
    type: 'main-select',
    iconFamily: 'schemaform',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      disableInput: true,
      disableAnchor: true,
      cType: 'main-select',
      id: 'main-select',
      lineWidth: 0,
      text: '',
      rect: {
        width: 128,
      },
      name: 'antdSelect',
      cname: '分图选择框',
      staticParams: {
        operation: 'partition',
      },
      attributeList: [
        {
          type: 'switch',
          label: '是否在全部分图中显示',
          id: 'isOverall',
          otherAttribute: {
            valuePropName: 'checked',
            hidden: true,
          },
        },
        {
          type: 'table',
          label: '数据',
          id: 'dataSource',
          rowKey: 'value',
          columns: [
            {
              name: '键名',
              code: 'label',
              width: 100,
              type: 'input',
              otherAttribute: {
                placeholder: '请输入键名',
                rules: [{ required: true, message: '请输入键名' }],
              },
            },
            {
              name: '键值',
              code: 'value',
              width: 150,
              align: 'center',
            },
          ],
        },
      ],
      initialValue: {
        isOverall: true,
        dataSource: [
          { label: '一次主接线图', value: 'main' },
          { label: '遥测总览', value: 'lettering' },
          { label: '通讯状态总览', value: 'communication' },
        ],
      },
    },
  },
  {
    name: '返回按钮',
    icon: 'icon-fanhui',
    type: 'returnBtn',
    iconFamily: 'schemaform',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      // id: `return-main-${s8()}`,
      tags: ['returnButton'],
      disableInput: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 155,
        height: 30,
      },
      initialValue: {
        dataSource: '返回一次主接线图',
      },
      attributeList: [
        {
          type: 'input',
          label: '按钮内容',
          id: 'dataSource',
          otherAttribute: {
            rules: [{ required: true, message: '请输入按钮内容' }],
          },
        },
      ],
      name: 'returnButton',
      cname: '返回按钮',
    },
  },
  {
    name: '列表组',
    icon: 'icon-list',
    type: 'listItem',
    iconFamily: 'schemaform',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      span: 6,
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 100,
        height: 50,
      },
      name: 'listitem',
      cname: '列表组',
      batchaddPens: true,
      filterAttrIdList: ['stepId', 'headerTitle', 'colNum', 'rowSpacing', 'height', 'width'],
      initialValue: {
        stepId: [
          {
            defaultValue: '0',
          },
        ],
        rowSpacing: 0,
        height: 50,
        width: 200,
        justifyContent: 'space-between',
        isBorderBottom: true,
        statusKey: 'status',
        headerTitle: '测量数据(CT变比：600/1)',
      },
      staticParams: {
        modalWidth: '50%',
      },
      attributeList: [
        {
          type: 'input',
          label: '行间距',
          id: 'rowSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '行间距必须' }],
          },
        },
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
          },
          options: justifyContentOptions,
        },
        {
          type: 'input',
          label: '长',
          id: 'width',
          otherAttribute: {
            rules: [{ required: true, message: '长必须' }],
          },
        },
        {
          type: 'input',
          label: '宽',
          id: 'height',
          otherAttribute: {
            rules: [{ required: true, message: '宽必须' }],
          },
        },
        {
          type: 'input',
          label: '标题',
          span: 12,
          id: 'headerTitle',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
        {
          type: 'label',
          label: '是否存在下边框',
          id: 'isBorderBottom',
          otherAttribute: {
            hidden: true,
          },
        },
        {
          type: 'label',
          label: '状态key',
          id: 'statusKey',
          otherAttribute: {
            hidden: true,
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: 'table数据:',
          span: 24,
          otherTableAttribute: {
            copyProperties: ['leftText', 'deviceId'],
          },
          columns: [
            {
              name: '左侧文本',
              code: 'leftText',
              label: '左侧文本',
              id: 'leftText',
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '左侧文本必须' }],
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
            ...commonAttr,
          ],
        },
      ],
    },
  },
  {
    name: '硬压板(红)',
    icon: 'sugar-a-Group16631',
    type: 'react',
    iconFamily: 'sugar',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      span: 6,
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 200,
        height: 50,
      },
      name: 'singleitem',
      cname: '列表列',
      batchaddPens: true,
      data: {},
      handelType: {
        0: { icon: 'sugar sugar-a-Group16631', fontSize: '30px' },
        1: { icon: 'sugar sugar-a-Group16621', fontSize: '30px' },
        null: { icon: 'sugar sugar-a-Group16631', fontSize: '30px' },
      },
      initialValue: {
        stepId: [
          {
            rightText: '装置检修',
            defaultValue: '0',
          },
        ],
        colNum: 2,
        colSpacing: 31,
        rowSpacing: 23,
        height: 29,
        width: 179,
        justifyContent: 'start',
        isBorder: true,
        headerTitle: '硬压板',
        hasIcon: true,
        statusKey: 'status',
      },
      staticParams: {
        modalWidth: '50%',
      },
      filterAttrIdList: [
        'stepId',
        'headerTitle',
        'colNum',
        'colSpacing',
        'rowSpacing',
        'height',
        'width',
      ],
      attributeList: [
        {
          type: 'input',
          label: '一行几列',
          id: 'colNum',
          otherAttribute: {
            rules: [{ required: true, message: '一行几列必须' }],
          },
        },
        {
          type: 'input',
          label: '列间距',
          id: 'colSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '列间距必须' }],
          },
        },
        {
          type: 'input',
          label: '行间距',
          id: 'rowSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '行间距必须' }],
          },
        },
        {
          type: 'input',
          label: '长',
          id: 'width',
          otherAttribute: {
            rules: [{ required: true, message: '长必须' }],
          },
        },
        {
          type: 'input',
          label: '宽',
          id: 'height',
          otherAttribute: {
            rules: [{ required: true, message: '宽必须' }],
          },
        },
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
            disabled: true,
          },
          options: justifyContentOptions,
        },
        {
          type: 'label',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'label',
          label: '是否存在图标',
          id: 'hasIcon',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'input',
          label: '标题',
          span: 12,
          id: 'headerTitle',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
        {
          type: 'label',
          label: '状态key',
          id: 'statusKey',
          otherAttribute: {
            rules: [{ required: true, message: '状态key必须' }],
            hidden: true,
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: '配置项数据:',
          span: 24,
          otherTableAttribute: {
            copyProperties: ['rightText', 'deviceId'],
          },
          columns: [
            {
              name: '文本',
              code: 'rightText',
              label: '文本',
              id: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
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
            ...commonAttr,
          ],
        },
      ],
    },
  },
  {
    name: '硬压板(绿)',
    icon: 'sugar-a-Group1663',
    type: 'react',
    iconFamily: 'sugar',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      span: 6,
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 200,
        height: 50,
      },
      name: 'singleitem',
      cname: '列表列',
      batchaddPens: true,
      data: {},
      handelType: {
        0: { icon: 'sugar sugar-a-Group1663', fontSize: '30px' },
        1: { icon: 'sugar sugar-a-Group1662', fontSize: '30px' },
        null: { icon: 'sugar sugar-a-Group1663', fontSize: '30px' },
      },
      initialValue: {
        stepId: [
          {
            rightText: '装置检修',
            defaultValue: '0',
          },
        ],
        colNum: 2,
        colSpacing: 31,
        rowSpacing: 23,
        height: 29,
        width: 179,
        justifyContent: 'start',
        isBorder: true,
        headerTitle: '硬压板',
        hasIcon: true,
        statusKey: 'status',
      },
      staticParams: {
        modalWidth: '50%',
      },
      filterAttrIdList: [
        'stepId',
        'headerTitle',
        'colNum',
        'colSpacing',
        'rowSpacing',
        'height',
        'width',
      ],
      attributeList: [
        {
          type: 'input',
          label: '一行几列',
          id: 'colNum',
          otherAttribute: {
            rules: [{ required: true, message: '一行几列必须' }],
          },
        },
        {
          type: 'input',
          label: '列间距',
          id: 'colSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '列间距必须' }],
          },
        },
        {
          type: 'input',
          label: '行间距',
          id: 'rowSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '行间距必须' }],
          },
        },
        {
          type: 'input',
          label: '长',
          id: 'width',
          otherAttribute: {
            rules: [{ required: true, message: '长必须' }],
          },
        },
        {
          type: 'input',
          label: '宽',
          id: 'height',
          otherAttribute: {
            rules: [{ required: true, message: '宽必须' }],
          },
        },
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
            disabled: true,
          },
          options: justifyContentOptions,
        },
        {
          type: 'label',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'label',
          label: '是否存在图标',
          id: 'hasIcon',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'input',
          label: '标题',
          span: 12,
          id: 'headerTitle',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
        {
          type: 'label',
          label: '状态key',
          id: 'statusKey',
          otherAttribute: {
            rules: [{ required: true, message: '状态key必须' }],
            hidden: true,
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: '配置项数据:',
          span: 24,
          otherTableAttribute: {
            copyProperties: ['rightText', 'deviceId'],
          },
          columns: [
            {
              name: '文本',
              label: '文本',
              code: 'rightText',
              id: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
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
            ...commonAttr,
          ],
        },
      ],
      preAttributeList: [
        {
          label: '文本',
          id: 'rightText',
          type: 'input',
          key: 'rightText',
          placeholder: '请输入文本',
          otherAttribute: {
            rules: [{ required: true, message: '文本必须' }],
          },
        },
      ],
    },
  },
  {
    name: '软压板',
    icon: 'sugar-pingguiyaban',
    type: 'react',
    iconFamily: 'sugar',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      span: 6,
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 200,
        height: 50,
      },
      name: 'singleitem',
      cname: '列表列',
      batchaddPens: true,
      data: {},
      initialValue: {
        stepId: [
          {
            rightText: '装置检修',
            defaultValue: '0',
          },
        ],
        colNum: 2,
        colSpacing: 31,
        rowSpacing: 23,
        height: 29,
        width: 179,
        justifyContent: 'start',
        isBorder: true,
        headerTitle: '软压板',
        hasIcon: true,
        statusKey: 'status',
      },
      filterAttrIdList: [
        'stepId',
        'headerTitle',
        'colNum',
        'colSpacing',
        'rowSpacing',
        'height',
        'width',
      ],
      staticParams: {
        modalWidth: '50%',
      },
      handelType: {
        0: {
          icon: 'sugar sugar-a-Group16622',
          fontSize: '16px',
        },
        1: { icon: 'sugar sugar-a-Group1662-1', fontSize: '12px' },
        null: {
          icon: 'sugar sugar-a-Group16622',
          fontSize: '16px',
        },
      },
      attributeList: [
        {
          type: 'input',
          label: '一行几列',
          id: 'colNum',
          otherAttribute: {
            rules: [{ required: true, message: '一行几列必须' }],
          },
        },
        {
          type: 'input',
          label: '列间距',
          id: 'colSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '列间距必须' }],
          },
        },
        {
          type: 'input',
          label: '行间距',
          id: 'rowSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '行间距必须' }],
          },
        },
        {
          type: 'input',
          label: '长',
          id: 'width',
          otherAttribute: {
            rules: [{ required: true, message: '长必须' }],
          },
        },
        {
          type: 'input',
          label: '宽',
          id: 'height',
          otherAttribute: {
            rules: [{ required: true, message: '宽必须' }],
          },
        },
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
            disabled: true,
          },
          options: justifyContentOptions,
        },
        {
          type: 'label',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'label',
          label: '是否存在图标',
          id: 'hasIcon',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'input',
          label: '标题',
          span: 12,
          id: 'headerTitle',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
        {
          type: 'label',
          label: '状态key',
          id: 'statusKey',
          otherAttribute: {
            rules: [{ required: true, message: '状态key必须' }],
            hidden: true,
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: '配置项数据:',
          span: 24,
          otherTableAttribute: {
            copyProperties: ['rightText', 'deviceId'],
          },
          columns: [
            {
              name: '文本',
              code: 'rightText',
              label: '文本',
              id: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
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
            ...commonAttr,
          ],
        },
      ],
    },
  },
  {
    name: '光字牌',
    icon: 'sugar-a-18guangzipai',
    type: 'react',
    iconFamily: 'sugar',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      span: 6,
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 200,
        height: 50,
      },
      name: 'singleitem',
      cname: '列表列',
      batchaddPens: true,
      data: {},
      handelType: {
        0: '#222629',
        1: '#FD4F43',
        null: '#222629',
      },
      filterAttrIdList: [
        'stepId',
        'headerTitle',
        'colNum',
        'colSpacing',
        'rowSpacing',
        'height',
        'width',
      ],
      initialValue: {
        stepId: [
          {
            rightText: '事故总信号',
            defaultValue: '0',
          },
          {
            rightText: '低压侧零序过流II段动作',
            defaultValue: '0',
          },
        ],
        colNum: 2,
        colSpacing: 18,
        rowSpacing: 18,
        height: 29,
        width: 199,
        justifyContent: 'center',
        isBorder: true,
        headerTitle: '35kv润风一线事故总',
        hasIcon: false,
        statusKey: 'status',
      },
      staticParams: {
        modalWidth: '50%',
      },
      attributeList: [
        {
          type: 'input',
          label: '一行几列',
          id: 'colNum',
          otherAttribute: {
            rules: [{ required: true, message: '一行几列必须' }],
          },
        },
        {
          type: 'input',
          label: '列间距',
          id: 'colSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '列间距必须' }],
          },
        },
        {
          type: 'input',
          label: '行间距',
          id: 'rowSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '行间距必须' }],
          },
        },
        {
          type: 'input',
          label: '长',
          id: 'width',
          otherAttribute: {
            rules: [{ required: true, message: '长必须' }],
          },
        },
        {
          type: 'input',
          label: '宽',
          id: 'height',
          otherAttribute: {
            rules: [{ required: true, message: '宽必须' }],
          },
        },
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
            disabled: true,
          },
          options: justifyContentOptions,
        },
        {
          type: 'label',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            hidden: true,
          },
        },
        {
          type: 'label',
          label: '是否存在图标',
          id: 'hasIcon',
          otherAttribute: {
            hidden: true,
          },
        },
        {
          type: 'input',
          label: '标题',
          span: 12,
          id: 'headerTitle',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
        {
          type: 'label',
          label: '状态key',
          id: 'statusKey',
          otherAttribute: {
            hidden: true,
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: '配置项数据:',
          span: 24,
          otherTableAttribute: {
            copyProperties: ['rightText', 'deviceId'],
          },
          columns: [
            {
              name: '文本',
              code: 'rightText',
              label: '文本',
              id: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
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
            ...commonAttr,
          ],
        },
      ],
    },
  },
  {
    name: '设备状态',
    icon: 'sugar-wangkou',
    type: 'react',
    iconFamily: 'sugar',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 30,
        height: 21,
      },
      name: 'deviceStatus',
      cname: '设备状态',
      data: {},
      handelType: {
        0: DeviceStatus_Green,
        1: DeviceStatus_Red,
        null: DeviceStatus_Green,
      },
      initialValue: {
        statusKey: 'status',
        defaultValue: '0',
      },
      attributeList: [
        {
          type: 'input',
          label: '状态key',
          id: 'statusKey',
          name: '状态key',
          code: 'statusKey',
          otherAttribute: {
            hidden: true,
          },
        },
        ...commonAttr,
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
  },
  {
    name: '控住把手',
    icon: 'sugar-i_yuanfangyaokong',
    type: 'react',
    iconFamily: 'sugar',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 200,
        height: 142,
      },
      name: 'controlHandle',
      cname: '控住把手',
      data: {},
      handelType: {
        0: {
          text: '控制把手(就地)',
          img: ControlHandle_local,
        },
        1: {
          text: '控制把手(远方)',
          img: ControlHandle_remote,
        },
        null: {
          text: '控制把手(就地)',
          img: ControlHandle_local,
        },
      },
      initialValue: {
        statusKey: 'status',
        defaultValue: '0',
      },
      attributeList: [
        ...commonAttr,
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
        {
          type: 'label',
          label: '状态key',
          id: 'statusKey',
          otherAttribute: {
            hidden: true,
          },
        },
      ],
    },
  },
  {
    name: '环形进度条',
    icon: 'icon-huanxingjindutiao',
    type: 'canvas',
    iconFamily: 'schemaform',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      disableInput: true,
      lineWidth: 0,
      innerText: '75',
      iconColor: '#808080',
      rect: {
        width: 34,
        height: 34,
      },
      name: 'processCircle',
      initialValue: {
        defaultValue: '0',
      },
      attributeList: [
        ...commonAttr,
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
  },
  {
    name: '环形进度条-finish',
    icon: 'icon-finish',
    type: 'icon',
    iconFamily: 'schemaform',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      disableInput: true,
      lineWidth: 0,
      innerText: '75',
      iconColor: '#808080',
      iconFamily: 'schemaform',
      icon: String.fromCharCode(+`0xe601`),
      rect: {
        width: 34,
        height: 34,
      },
      name: 'processfinish',
      initialValue: {
        defaultValue: '0',
      },
      attributeList: [
        ...commonAttr,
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
  },
  // {
  //   name: '装置信息',
  //   icon: 'icon-huanxingjindutiao',
  //   type: 'canvas',
  //   iconFamily: 'schemaform',
  //   isNotComponent: true,
  //   memberType: OPERATION_TYPE.DIAGRAM,
  //   width: 180,
  //   height: 30,
  //   data: {
  //     text: '',
  //     disableInput: true,
  //     lineWidth: 1,
  //     innerText: {
  //       rightText: '事故总信息',
  //       textColor: '#ffffff',
  //     },
  //     fontSize: 15,
  //     background: 'transparent',
  //     rect: {
  //       width: 180,
  //       height: 30,
  //     },
  //     name: 'deviceInformation',
  //     initialValue: {
  //       defaultValue: '0',
  //     },
  //     handelType: {
  //       0: { icon: String.fromCharCode(+`0xe64f`), iconFamily: 'sugar' },
  //       1: { icon: String.fromCharCode(+`0xe650`), iconFamily: 'sugar' },
  //       null: { icon: String.fromCharCode(+`0xe64f`), iconFamily: 'sugar' },
  //     },
  //     attributeList: [
  //       ...commonAttr,
  //       {
  //         name: '默认值',
  //         code: 'defaultValue',
  //         type: 'input',
  //         label: '默认值',
  //         otherAttribute: {
  //           rules: [{ required: true, message: '请输入默认值' }],
  //         },
  //         id: 'defaultValue',
  //         defaultValue: true,
  //       },
  //     ],
  //   },
  // },
  {
    name: '硬压板(红)',
    icon: 'sugar-a-Group16631',
    type: 'react',
    iconFamily: 'sugar',
    isNotComponent: true,
    memberType: OPERATION_TYPE.DIAGRAM,
    data: {
      span: 6,
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 200,
        height: 50,
      },
      name: 'deviceInformation',
      cname: '列表列',
      batchaddPens: true,
      data: {},
      handelType: {
        0: { icon: String.fromCharCode(+`0xe64f`), iconFamily: 'sugar' },
        1: { icon: String.fromCharCode(+`0xe650`), iconFamily: 'sugar' },
        null: { icon: String.fromCharCode(+`0xe64f`), iconFamily: 'sugar' },
      },
      initialValue: {
        stepId: [
          {
            rightText: '装置检修',
            defaultValue: '0',
          },
        ],
        colNum: 2,
        colSpacing: 31,
        rowSpacing: 23,
        height: 29,
        width: 179,
        justifyContent: 'start',
        isBorder: true,
        headerTitle: '硬压板',
        hasIcon: true,
        statusKey: 'status',
      },
      staticParams: {
        modalWidth: '50%',
      },
      filterAttrIdList: [
        'stepId',
        'headerTitle',
        'colNum',
        'colSpacing',
        'rowSpacing',
        'height',
        'width',
      ],
      attributeList: [
        {
          type: 'input',
          label: '一行几列',
          id: 'colNum',
          otherAttribute: {
            rules: [{ required: true, message: '一行几列必须' }],
          },
        },
        {
          type: 'input',
          label: '列间距',
          id: 'colSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '列间距必须' }],
          },
        },
        {
          type: 'input',
          label: '行间距',
          id: 'rowSpacing',
          otherAttribute: {
            rules: [{ required: true, message: '行间距必须' }],
          },
        },
        {
          type: 'input',
          label: '长',
          id: 'width',
          otherAttribute: {
            rules: [{ required: true, message: '长必须' }],
          },
        },
        {
          type: 'input',
          label: '宽',
          id: 'height',
          otherAttribute: {
            rules: [{ required: true, message: '宽必须' }],
          },
        },
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
            disabled: true,
          },
          options: justifyContentOptions,
        },
        {
          type: 'label',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'label',
          label: '是否存在图标',
          id: 'hasIcon',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
            hidden: true,
          },
        },
        {
          type: 'input',
          label: '标题',
          span: 12,
          id: 'headerTitle',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
        {
          type: 'label',
          label: '状态key',
          id: 'statusKey',
          otherAttribute: {
            rules: [{ required: true, message: '状态key必须' }],
            hidden: true,
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: '配置项数据:',
          span: 24,
          otherTableAttribute: {
            copyProperties: ['rightText', 'deviceId'],
          },
          columns: [
            {
              name: '文本',
              code: 'rightText',
              label: '文本',
              id: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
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
            ...commonAttr,
          ],
        },
      ],
    },
  },
];
