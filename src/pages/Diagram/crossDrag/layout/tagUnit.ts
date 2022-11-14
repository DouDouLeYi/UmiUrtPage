import { commonAttr } from '@/pages/Sugar/candy/core/assembly/helper';

export default (pen: any) => {
  return {
    otherParams: {
      title: `编辑点位单位组件`,
      isTitleNode: true,
    },
    initialValue: {
      isStaticText: true,
      ...pen.data,
    },
    column: [
      ...commonAttr(
        {
          otherAttribute: {
            allowClear: false,
            rules: [{ required: true, message: '请选择设备编号' }],
          },
        },
        {
          otherAttribute: {
            allowClear: false,
            rules: [{ required: true, message: '请选择点位名称' }],
          },
        },
      ),
      {
        name: '文本框',
        label: '文本框',
        code: 'staticText',
        id: 'staticText',
        type: 'input',
        otherAttribute: {
          allowClear: true,
          rules: [{ required: false, message: '请输入文本' }],
        },
      },
      {
        label: '是否显示文本',
        id: 'isStaticText',
        type: 'switch',
        otherAttribute: {
          valuePropName: 'checked',
        },
      },
      {
        name: '数据',
        label: '数据',
        code: 'value',
        id: 'value',
        type: 'input',
        otherAttribute: {
          rules: [{ required: true, message: '数据必须' }],
        },
      },
      {
        name: '单位',
        label: '单位',
        code: 'unit',
        id: 'unit',
        type: 'input',
        otherAttribute: {
          rules: [{ required: true, message: '单位必须' }],
        },
      },
      {
        name: '倍率',
        label: '倍率',
        code: 'multiplier',
        id: 'multiplier',
        type: 'input',
        otherAttribute: {
          rules: [
            {
              required: false,
              message: '请输入数字',
              pattern: new RegExp(
                /^-?([1-9]\d*\.\d*|0\.\d*[1-9]\d*|0?\.0+|0)|(\-|\+)?\d+(\.\d+)?$/,
                'g',
              ),
            },
          ],
        },
      },
      {
        label: '是否为状态',
        id: 'isStatus',
        type: 'switch',
        otherAttribute: {
          valuePropName: 'checked',
        },
      },
      {
        label: '数值精度',
        id: 'precision',
        type: 'input',
        otherAttribute: {
          rules: [
            {
              required: false,
              message: '请输入正整数',
              pattern: new RegExp(/^[1-9]\d*|0$/, 'g'),
            },
          ],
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
    ],
    staticParams: {},
  };
};
