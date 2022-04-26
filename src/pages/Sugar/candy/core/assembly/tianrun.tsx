import { s8 } from '@topology/core';
import ControlHandle_local from '@/assets/img/Sugar/ControlHandle_local.png';
import ControlHandle_remote from '@/assets/img/Sugar/ControlHandle_remote.png';

export default [
  {
    name: '分图选择框',
    icon: 'icon-select',
    type: 'main-select',
    iconFamily: 'schemaform',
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
    data: {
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
    data: {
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
      initialValue: {
        rowSpacing: 0,
        height: 50,
        width: 200,
        justifyContent: 'space-between',
        isBorderBottom: true,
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
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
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
          type: 'switch',
          label: '是否存在下边框',
          id: 'isBorderBottom',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: 'table数据:',
          span: 24,
          columns: [
            {
              name: '左侧文本',
              code: 'leftText',
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '左侧文本必须' }],
              },
            },
            {
              name: '右侧文本',
              code: 'rightText',
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '右侧文本必须' }],
              },
            },
            {
              name: '设备编号',
              code: 'deviceId',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '设备编号必须' }],
                response: {
                  getGlobal: true,
                  dicUrl: 'deviceId',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'deviceId',
              },
            },
            {
              name: '点位名称',
              code: 'tagName',
              type: 'input',
              isDraw: true,
              otherAttribute: {
                rules: [{ required: true, message: '点位名称必须' }],
                response: {
                  getGlobal: true,
                  dicUrl: 'tagName',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'tagName',
              },
            },
          ],
        },
      ],
      preAttributeList: [
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
          },
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
        },
        {
          type: 'switch',
          label: '是否存在下边框',
          id: 'isBorderBottom',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        {
          label: '左侧文本',
          id: 'leftText',
          type: 'input',
          key: 'leftText',
          placeholder: '请输入左侧文本',
          otherAttribute: {
            rules: [{ required: true, message: '左侧文本必须' }],
          },
        },
        {
          label: '右侧文本',
          id: 'rightText',
          type: 'input',
          key: 'rightText',
          placeholder: '请输入右侧文本',
          otherAttribute: {
            rules: [{ required: true, message: '右侧文本必须' }],
          },
        },
        {
          type: 'input',
          label: '设备编号',
          id: 'deviceId',
          isDraw: true,
          otherAttribute: {
            rules: [{ required: true, message: '请输入设备编号' }],
          },
          defaultValue: true,
          response: {
            getGlobal: true,
            dicUrl: 'deviceId',
          },
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
          isDraw: true,
          defaultValue: true,
          response: {
            getGlobal: true,
            dicUrl: 'tagName',
          },
        },
      ],
    },
  },
  {
    name: '列表列',
    icon: 'icon-col',
    type: 'react',
    iconFamily: 'schemaform',
    data: {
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
        stepId: [{}],
        colNum: 2,
        colSpacing: 31,
        rowSpacing: 23,
        height: 29,
        width: 179,
        bcKey: 'status',
        justifyContent: 'center',
        isBorder: true,
        hasIcon: true,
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
          type: 'br',
          id: s8(),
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
          },
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
        },
        {
          type: 'br',
          id: s8(),
        },
        {
          type: 'switch',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        {
          type: 'switch',
          label: '是否存在图标',
          id: 'hasIcon',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        {
          type: 'table',
          id: 'stepId',
          label: 'table数据:',
          span: 24,
          columns: [
            {
              name: '文本',
              code: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
              },
            },
            {
              name: '状态值',
              code: 'status',
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '状态值必须' }],
              },
            },
            {
              name: '设备编号',
              code: 'deviceId',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '设备编号必须' }],
                size: 'small',
                response: {
                  getGlobal: true,
                  dicUrl: 'deviceId',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'deviceId',
              },
            },
            {
              name: '点位名称',
              code: 'tagName',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '点位名称必须' }],
                response: {
                  getGlobal: true,
                  dicUrl: 'tagName',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'tagName',
              },
            },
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
        {
          label: '状态值',
          id: 'status',
          type: 'input',
          placeholder: '请输入状态',
          key: 'status',
          otherAttribute: {
            rules: [{ required: true, message: '状态值必须' }],
          },
        },
        {
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
          },
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
        },
        {
          type: 'br',
          id: s8(),
        },
        {
          type: 'switch',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        {
          type: 'switch',
          label: '是否存在图标',
          id: 'hasIcon',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        {
          type: 'input',
          label: '设备编号',
          id: 'deviceId',
          isDraw: true,
          otherAttribute: {
            rules: [{ required: true, message: '设备编号必须' }],
            size: 'small',
          },
          response: {
            getGlobal: true,
            dicUrl: 'deviceId',
          },
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
          isDraw: true,
          response: {
            getGlobal: true,
            dicUrl: 'tagName',
          },
        },
      ],
    },
  },
  {
    name: '硬压板',
    icon: 'sugar-a-Group16631',
    type: 'react',
    iconFamily: 'sugar',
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
        2: { icon: 'sugar sugar-a-Group1663', fontSize: '30px' },
        3: { icon: 'sugar sugar-a-Group1662', fontSize: '30px' },
      },
      initialValue: {
        stepId: [
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
        ],
        colNum: 2,
        colSpacing: 31,
        rowSpacing: 23,
        height: 29,
        width: 179,
        bcKey: 'status',
        justifyContent: 'center',
        isBorder: true,
        headerTitle: '硬压板',
        hasIcon: true,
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
          type: 'br',
          id: 'xx',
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
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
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
          columns: [
            {
              name: '文本',
              code: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
              },
            },
            {
              name: '设备编号',
              code: 'deviceId',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '设备编号必须' }],
                size: 'small',
                response: {
                  getGlobal: true,
                  dicUrl: 'deviceId',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'deviceId',
              },
            },
            {
              name: '点位名称',
              code: 'tagName',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '点位名称必须' }],
                response: {
                  getGlobal: true,
                  dicUrl: 'tagName',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'tagName',
              },
            },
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
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
          },
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
        },
        {
          type: 'br',
          id: s8(),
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
          label: '设备编号',
          id: 'deviceId',
          isDraw: true,
          otherAttribute: {
            rules: [{ required: true, message: '设备编号必须' }],
            size: 'small',
          },
          response: {
            getGlobal: true,
            dicUrl: 'deviceId',
          },
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
          isDraw: true,
          response: {
            getGlobal: true,
            dicUrl: 'tagName',
          },
        },
      ],
    },
  },
  {
    name: '软压板(红)',
    icon: 'icon-fuwuqi',
    type: 'react',
    iconFamily: 'schemaform',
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
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
          {
            rightText: '装置检修',
          },
        ],
        colNum: 2,
        colSpacing: 31,
        rowSpacing: 23,
        height: 29,
        width: 179,
        bcKey: 'status',
        justifyContent: 'center',
        isBorder: true,
        headerTitle: '软压板',
        hasIcon: true,
        statusKey: 'status',
      },
      staticParams: {
        modalWidth: '50%',
      },
      handelType: {
        0: {
          icon: 'sugar sugar-a-Group16622',
          fontSize: '16px',
        },
        1: { icon: 'sugar sugar-a-Group1662-1', fontSize: '12px' },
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
          type: 'br',
          id: 'xx',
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
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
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
          columns: [
            {
              name: '文本',
              code: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
              },
            },
            {
              name: '设备编号',
              code: 'deviceId',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '设备编号必须' }],
                size: 'small',
                response: {
                  getGlobal: true,
                  dicUrl: 'deviceId',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'deviceId',
              },
            },
            {
              name: '点位名称',
              code: 'tagName',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '点位名称必须' }],
                response: {
                  getGlobal: true,
                  dicUrl: 'tagName',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'tagName',
              },
            },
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
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
          },
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
        },
        {
          type: 'br',
          id: s8(),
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
          label: '设备编号',
          id: 'deviceId',
          isDraw: true,
          otherAttribute: {
            rules: [{ required: true, message: '设备编号必须' }],
            size: 'small',
          },
          response: {
            getGlobal: true,
            dicUrl: 'deviceId',
          },
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
          isDraw: true,
          response: {
            getGlobal: true,
            dicUrl: 'tagName',
          },
        },
      ],
    },
  },
  {
    name: '设备信号',
    icon: 'icon-shebeiguanli',
    type: 'react',
    iconFamily: 'schemaform',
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
      },
      initialValue: {
        stepId: [
          {
            rightText: '事故总信号',
          },
          {
            rightText: '低压侧零序过流II段动作',
          },
          {
            rightText: '事故总信号',
          },
          {
            rightText: '低压侧零序过流II段动作',
          },
          {
            rightText: '事故总信号',
          },
          {
            rightText: '低压侧零序过流II段动作',
          },
          {
            rightText: '事故总信号',
          },
          {
            rightText: '低压侧零序过流II段动作',
          },
          {
            rightText: '事故总信号',
          },
          {
            rightText: '低压侧零序过流II段动作',
          },
        ],
        colNum: 2,
        colSpacing: 18,
        rowSpacing: 18,
        height: 29,
        width: 199,
        bcKey: 'status',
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
          type: 'br',
          id: 'xx',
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
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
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
          span: 8,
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

          columns: [
            {
              name: '文本',
              code: 'rightText',
              width: 100,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '文本必须' }],
              },
            },
            {
              name: '设备编号',
              code: 'deviceId',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '设备编号必须' }],
                size: 'small',
                response: {
                  getGlobal: true,
                  dicUrl: 'deviceId',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'deviceId',
              },
            },
            {
              name: '点位名称',
              code: 'tagName',
              isDraw: true,
              type: 'input',
              otherAttribute: {
                rules: [{ required: true, message: '点位名称必须' }],
                response: {
                  getGlobal: true,
                  dicUrl: 'tagName',
                },
              },
              response: {
                getGlobal: true,
                dicUrl: 'tagName',
              },
            },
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
          type: 'select',
          label: '内容对齐方式',
          id: 'justifyContent',
          otherAttribute: {
            rules: [{ required: true, message: '内容对齐方式必须' }],
          },
          options: [
            {
              label: '居中对齐',
              value: 'center',
            },
            {
              label: '两边对齐',
              value: 'space-between',
            },
          ],
        },
        {
          type: 'br',
          id: s8(),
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
          label: '设备编号',
          id: 'deviceId',
          isDraw: true,
          otherAttribute: {
            rules: [{ required: true, message: '设备编号必须' }],
            size: 'small',
          },
          response: {
            getGlobal: true,
            dicUrl: 'deviceId',
          },
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
          isDraw: true,
          response: {
            getGlobal: true,
            dicUrl: 'tagName',
          },
        },
      ],
    },
  },
  {
    name: '设备状态',
    icon: 'icon-shebeiguanli',
    type: 'react',
    iconFamily: 'schemaform',
    data: {
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 200,
        height: 50,
      },
      name: 'deviceStatus',
      cname: '设备状态',
      batchaddPens: true,
      data: {},
      initialValue: {
        headerTitle: '装置通讯状态',
        colSpacing: 180,
      },
      attributeList: [
        {
          type: 'input',
          label: '标题',
          id: 'headerTitle',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
      ],
      preAttributeList: [
        {
          label: '标题',
          id: 'headerTitle',
          type: 'input',
          key: 'headerTitle',
          placeholder: '请输入标题',
          otherAttribute: {
            rules: [{ required: true, message: '标题必须' }],
          },
        },
      ],
    },
  },
  {
    name: '控住把手',
    icon: 'icon-shebeiguanli',
    type: 'react',
    iconFamily: 'schemaform',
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
      initialValue: {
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
        statusKey: 'status',
      },
      attributeList: [
        {
          type: 'select',
          label: '设备编号',
          id: 'deviceId',
          otherAttribute: {
            rules: [{ required: true, message: '设备编号必须' }],
            size: 'small',
            options: [
              {
                label: '测试',
                value: 'test',
              },
              {
                label: 'cshiw2',
                value: 'cshiw2',
              },
            ],
          },
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
        },
        {
          type: 'label',
          label: '状态key',
          id: 'handelType',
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
      ],
    },
  },
];
