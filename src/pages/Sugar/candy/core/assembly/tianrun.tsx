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
          defaultValue: true,
        },
        {
          type: 'input',
          label: '输入框label',
          id: 'inputid',
        },
        {
          type: 'test',
          label: '输入框label',
          id: 'labelid',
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
      data: {
        dataSource: [
          { label: '主页', value: 'main' },
          { label: '选项2', value: s8() },
          { label: '选项3', value: s8() },
        ],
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
    },
  },
  {
    name: '返回按钮',
    icon: 'icon-fanhui',
    type: 'react',
    iconFamily: 'schemaform',
    data: {
      disableInput: true,
      disableAnchor: true,
      lineWidth: 0,
      text: '',
      rect: {
        width: 130,
        height: 35,
      },
      name: 'returnButton',
      data: {
        dataSource: '一次性接线图',
      },
    },
  },
  {
    name: '列表组',
    icon: 'icon-list',
    type: 'react',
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
    },
  },
];
