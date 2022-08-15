import {
  commonAttr,
  layoutOptions,
  borderLayoutOptions,
  justifyContentOptions,
} from '@/pages/Sugar/candy/core/assembly/helper';

export default (pen) => {
  return {
    otherParams: {
      title: `编辑“${pen.name}”组件`,
      isTitleNode: true,
    },
    initialValue: {
      ...pen.data,
    },
    column: [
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
        type: 'select',
        label: '选择边框',
        id: 'borderLayout',
        otherAttribute: {
          rules: [{ required: false, message: '选择边框' }],
          disabled: true,
          allowClear: true,
        },
        options: borderLayoutOptions,
      },
      {
        type: 'select',
        label: '选择布局',
        id: 'chooseLayout',
        otherAttribute: {
          rules: [{ required: true, message: '内容对齐方式必须' }],
          disabled: true,
        },
        options: layoutOptions,
      },
      {
        type: 'select',
        label: '内容对齐方式',
        id: 'justifyType',
        otherAttribute: {
          rules: [{ required: true, message: '内容对齐方式必须' }],
          disabled: true,
        },
        options: justifyContentOptions,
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
    ],
  };
};
