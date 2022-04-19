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
      locked: 1,
      text: '',
      rect: {
        width: 128,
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
                rules: [],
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
      batchaddPens: true,
      initialValue: {
        rowSpacing: 0,
        height: 50,
        width: 200,
        justifyContent: 'space-between',
        isBorderBottom: true,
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
          type: 'trtable',
          id: 'stepId',
          label: 'table数据:',
          span: 24,
          column: [
            {
              title: '左侧文本',
              dataIndex: 'leftText',
              width: '20%',
              editable: true,
            },
            {
              title: '右侧文本',
              dataIndex: 'rightText',
              width: '20%',
              editable: true,
            },
            {
              title: '设备编号',
              dataIndex: 'deviceId',
              editable: true,
            },
            {
              title: '点位名称',
              dataIndex: 'tagName',
              editable: true,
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
          span: 11,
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
          span: 11,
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
          otherAttribute: {
            rules: [{ required: true, message: '请输入设备编号' }],
          },
          defaultValue: true,
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
          defaultValue: true,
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
      batchaddPens: true,
      data: {},
      initialValue: {
        dataSource: [
          {
            status: '1',
            bc: 'red',
          },
          {
            status: '2',
            bc: 'green',
          },
        ],
        colNum: 2,
        colSpacing: 18,
        rowSpacing: 18,
        height: 50,
        width: 200,
        bcKey: 'status',
        justifyContent: 'center',
        isBorder: true,
      },
      staticParams: {
        modalWidth: 800,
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
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        /* {
          type: 'input',
          label: '背景取值key',
          id: 'bcKey',
          otherAttribute: {
            rules: [{ required: true, message: '背景取值key必须' }],
          },
        }, */
        {
          type: 'trtable',
          id: 'stepId',
          label: 'table数据:',
          span: 24,
          column: [
            {
              title: '文本',
              dataIndex: 'rightText',
              width: 100,
              editable: true,
            },
            {
              title: '状态值',
              dataIndex: 'status',
              editable: true,
            },
            {
              title: '背景颜色',
              dataIndex: 'backgroundColor',
              type: 'colorpicker',
              editable: true,
            },
            {
              title: '设备编号',
              dataIndex: 'deviceId',
              editable: true,
            },
            {
              title: '点位名称',
              dataIndex: 'tagName',
              editable: true,
            },
          ],
        },
      ],
      preAttributeList: [
        {
          label: '文本',
          id: 'rightText',
          type: 'input',
          span: 7,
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
          span: 7,
          placeholder: '请输入状态',
          key: 'status',
          otherAttribute: {
            rules: [{ required: true, message: '状态值必须' }],
          },
        },
        {
          label: '背景颜色',
          id: 'backgroundColor',
          type: 'input',
          span: 7,
          placeholder: '请输入背景颜色',
          key: 'backgroundColor',
          otherAttribute: {
            rules: [{ required: true, message: '背景颜色必须' }],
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
          type: 'switch',
          label: '是否存在边框',
          id: 'isBorder',
          otherAttribute: {
            valuePropName: 'checked',
            rules: [{ required: true, message: '字段必须' }],
          },
        },
        {
          type: 'input',
          label: '设备编号',
          id: 'deviceId',
          otherAttribute: {
            rules: [{ required: true, message: '请输入设备编号' }],
          },
          defaultValue: true,
        },
        {
          type: 'input',
          label: '点位名称',
          otherAttribute: {
            rules: [{ required: true, message: '请输入点位名称' }],
          },
          id: 'tagName',
          defaultValue: true,
        },
      ],
    },
  },
];
