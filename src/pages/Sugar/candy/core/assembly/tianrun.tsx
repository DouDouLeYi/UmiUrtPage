import { s8 } from '@topology/core';

export default [
  {
    name: '选择框',
    icon: 'icon-select',
    type: 'select',
    iconFamily: 'schemaform',
    data: {
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      locked: 1,
      text: '',
      rect: {
        width: 120,
      },
      name: 'antdSelect',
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
          },
        },
        {
          type: 'select',
          label: '下拉框测试',
          id: 'test',
          isAskServece: false,
          options: [{ value: '1', label: 'kkkk' }],
          optionsField: {
            cValue: 'value',
            cLabel: 'label',
          },
        },
        {
          type: 'table',
          label: '数据',
          id: 'dataSource',
          columns: [
            {
              title: '属性值',
              dataIndex: 'label',
            },
            {
              title: '属性ID',
              dataIndex: 'value',
              editable: false,
            },
          ],
        },
      ],
      initialValue: {
        isOverall: true,
        dataSource: [
          { label: '主页', value: 'main' },
          { label: '选项2', value: s8() },
          { label: '选项3', value: s8() },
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
      data: {},

      initialValue: {
        dataSource: [
          {
            label: 'ces',
            value: '111',
          },
        ],
        isOverall: true,
        colNum: 2,
        colSpacing: 18,
        height: 200,
        width: 50,
      },
      attributeList: [
        {
          type: 'input',
          label: '一行几列',
          id: 'colNum',
          rules: [{ required: true, message: '一行几列必须' }],
        },
        {
          type: 'input',
          label: '列间距',
          id: 'colSpacing',
          rules: [{ required: true, message: '列间距必须' }],
        },
        {
          type: 'input',
          label: '长',
          id: 'width',
          rules: [{ required: true, message: '长必须' }],
        },
        {
          type: 'input',
          label: '宽',
          id: 'height',
          rules: [{ required: true, message: '宽必须' }],
        },
        {
          type: 'switch',
          label: '是否在全部分图中显示',
          id: 'isOverall',
          defaultValue: true,
          rules: [{ required: true, message: '宽必须' }],
        },
        {
          type: 'table',
          label: '数据',
          id: 'dataSource',
          columns: [
            {
              title: '属性值',
              dataIndex: 'label',
            },
            {
              title: '属性ID',
              dataIndex: 'value',
              editable: false,
            },
          ],
        },
      ],
    },
  },
];
