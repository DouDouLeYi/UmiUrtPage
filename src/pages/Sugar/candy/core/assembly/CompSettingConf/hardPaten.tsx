const hardPlatenConf = [
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '3',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 559.4250015258787,
    y: 339.69999999999993,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '66f5233',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '66f5233',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '66f5233',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '66f5233',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '3',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 559.4250015258787,
    y: 396.89999999999986,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '6955f13c',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '6955f13c',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '6955f13c',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '6955f13c',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '5',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 559.4250015258787,
    y: 454.0999999999999,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '4d58ff5c',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '4d58ff5c',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '4d58ff5c',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '4d58ff5c',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '3',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 559.4250015258787,
    y: 511.3,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '16211465',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '16211465',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '16211465',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '16211465',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '3',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 559.4250015258787,
    y: 568.5,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '25cae72',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '25cae72',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '25cae72',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '25cae72',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '4',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 790.4250015258788,
    y: 339.69999999999993,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '9017906',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '9017906',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '9017906',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '9017906',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '4',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 790.4250015258788,
    y: 396.89999999999986,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '2de535',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '2de535',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '2de535',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '2de535',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '6',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 790.4250015258788,
    y: 454.0999999999999,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '8f60b60',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '8f60b60',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '8f60b60',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '8f60b60',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '4',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 790.4250015258788,
    y: 511.3,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '41e4ea0f',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '41e4ea0f',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '41e4ea0f',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '41e4ea0f',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    data: {
      backgroundColor: '#222629',
      rightText: '装置检修',
      status: '3',
      deviceId: 'test',
      tagName: '3333',
      justifyContent: 'center',
      isBorder: true,
    },
    name: 'singleitem',
    width: 196.90000000000003,
    height: 31.900000000000006,
    x: 790.4250015258788,
    y: 568.5,
    disableAnchor: true,
    disableInput: true,
    lineWidth: 0,
    attributeList: [
      {
        label: '文本',
        id: 'rightText',
        type: 'input',
        key: 'rightText',
        placeholder: '请输入文本',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '文本必须',
            },
          ],
        },
      },
      {
        label: '状态值',
        id: 'status',
        type: 'input',
        placeholder: '请输入状态',
        key: 'status',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '状态值必须',
            },
          ],
        },
      },
      {
        label: '背景颜色',
        id: 'backgroundColor',
        type: 'trcolor',
        placeholder: '请输入背景颜色',
        key: 'backgroundColor',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '背景颜色必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyContent',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '内容对齐方式必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '字段必须',
            },
          ],
        },
      },
      {
        type: 'select',
        label: '设备编号',
        id: 'deviceId',
        otherAttribute: {
          rules: [
            {
              required: true,
              message: '设备编号必须',
            },
          ],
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
          rules: [
            {
              required: true,
              message: '请输入点位名称',
            },
          ],
        },
        id: 'tagName',
      },
    ],
    fontSize: 12,
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: 'd2e3957',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: 'd2e3957',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: 'd2e3957',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: 'd2e3957',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
  },
  {
    text: '硬压板',
    rect: {
      width: 160,
      height: 30,
    },
    name: 'text',
    width: 176,
    height: 33,
    x: 559.4250015258787,
    y: 281.94999999999993,
    data: {},
    id: '423aeb43',
    lineWidth: 1,
    fontSize: '20',
    lineHeight: 1.5,
    anchors: [
      {
        id: '0',
        penId: '423aeb43',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: '423aeb43',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: '423aeb43',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: '423aeb43',
        x: 0,
        y: 0.5,
      },
    ],
    rotate: 0,
    tags: [],
    textAlign: 'left',
    textColor: '#ffffff',
  },
];

export default hardPlatenConf;
