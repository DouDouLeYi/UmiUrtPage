export interface renderFormItemOptionsType {
  name: string;
  label: string;
  type: 'inputNumber' | 'colorPick' | 'selectLine' | 'switch' | 'select' | 'textArea';
  initialValue?: string | number;
  placeholder?: string;
  max?: number;
  min?: number;
  initialColor?: string;
  option?: { value: string | number; label: string }[];
  renderOtherItem?: Record<string, renderFormItemOptionsType[]>;
  rows?: number;
  rules?: any[];
}
export const renderFormItemOptions: renderFormItemOptionsType[] = [
  {
    type: 'inputNumber',
    label: '时长（ms）',
    name: 'duration',
    min: 0,
    max: 1100,
    initialValue: 200,
  },
  {
    type: 'inputNumber',
    label: '偏移X',
    name: 'x',
    placeholder: 'px',
  },
  {
    type: 'inputNumber',
    label: '偏移Y',
    name: 'y',
    placeholder: 'px',
  },
  {
    type: 'inputNumber',
    name: 'scale',
    label: '缩放',
  },
  {
    type: 'inputNumber',
    label: '圆角',
    name: 'borderRadius',
    placeholder: '<1比例',
    min: 0,
    max: 1,
  },
  {
    type: 'inputNumber',
    label: '旋转',
    name: 'rotate',
    placeholder: '°',
  },
  {
    type: 'inputNumber',
    name: 'progress',
    label: '进度',
  },
  {
    type: 'colorPick',
    name: 'progressColor',
    label: '进度颜色',
    initialColor: '#ee3f4d',
  },
  { type: 'selectLine', name: 'lineDash', label: '线条样式' },
  {
    type: 'inputNumber',
    label: '线条宽度',
    name: 'lineWidth',
    placeholder: 'px',
  },
  {
    type: 'inputNumber',
    label: '线条偏移',
    name: 'lineDashOffset',
    placeholder: 'px',
  },
  {
    type: 'inputNumber',
    label: '透明度',
    name: 'globalAlpha',
    placeholder: '(0-1)',
    max: 1,
    min: 0,
  },
  {
    type: 'switch',
    label: '显示',
    name: 'visible',
  },
  {
    type: 'select',
    label: '线条渐变',
    name: 'strokeType',
    option: [
      {
        value: 0,
        label: '无',
      },
      {
        value: 1,
        label: '线性渐变',
      },
    ],
    renderOtherItem: {
      none: [
        {
          type: 'colorPick',
          name: 'color',
          label: '颜色',
          initialColor: '#ee3f4d',
        },
      ],
      linear: [
        {
          type: 'colorPick',
          name: 'lineGradientFromColor',
          label: '开始颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'colorPick',
          name: 'lineGradientFromColor',
          label: '结束颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'inputNumber',
          label: '渐变角度',
          name: 'lineGradientAngle',
        },
      ],
    },
  },
  {
    type: 'select',
    label: '背景',
    name: 'bkType',
    option: [
      {
        value: 0,
        label: '纯色背景',
      },
      {
        value: 1,
        label: '线性渐变',
      },
      {
        value: 2,
        label: '径向渐变',
      },
    ],
    renderOtherItem: {
      none: [
        {
          type: 'colorPick',
          name: 'background',
          label: '背景颜色',
          initialColor: '#ee3f4d',
        },
      ],
      linear: [
        {
          type: 'colorPick',
          name: 'gradientFromColor',
          label: '开始颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'colorPick',
          name: 'gradientToColor',
          label: '结束颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'inputNumber',
          label: '渐变角度',
          name: 'gradientAngle',
        },
      ],
      radial: [
        {
          type: 'colorPick',
          name: 'gradientFromColor',
          label: '开始颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'colorPick',
          name: 'gradientToColor',
          label: '结束颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'inputNumber',
          label: '渐变半径',
          name: 'gradientRadius',
        },
      ],
    },
  },
  {
    type: 'colorPick',
    name: 'shadowColor',
    label: '阴影颜色',
    initialColor: '#ee3f4d',
  },
  {
    type: 'inputNumber',
    label: '阴影模糊',
    name: 'shadowBlur',
  },
  {
    type: 'inputNumber',
    label: '阴影X偏移',
    name: 'shadowOffsetX',
  },
  {
    type: 'inputNumber',
    label: '阴影Y偏移',
    name: 'shadowOffsetY',
  },
  {
    type: 'switch',
    label: '文字阴影',
    name: '20',
  },
  {
    type: 'inputNumber',
    label: '字体大小',
    name: 'fontSize',
  },
  {
    type: 'colorPick',
    name: 'textColor',
    label: '文字颜色',
    initialColor: '#ee3f4d',
  },
  {
    type: 'colorPick',
    name: 'hoverTextColor',
    label: '浮动文字颜色',
    initialColor: '#ee3f4d',
  },
  {
    type: 'colorPick',
    name: 'activeTextColor',
    label: '选中文字颜色',
    initialColor: '#ee3f4d',
  },
  {
    type: 'colorPick',
    name: 'textBackground',
    label: '文字背景',
    initialColor: '#ee3f4d',
  },
  {
    type: 'select',
    label: '倾斜',
    name: 'fontStyle',
    option: [
      {
        value: 'normal',
        label: '正常',
      },
      {
        value: 'italic',
        label: '倾斜',
      },
    ],
  },
  {
    type: 'select',
    label: '加粗',
    name: 'fontWeight',
    option: [
      {
        value: 400,
        label: '正常',
      },
      {
        value: 700,
        label: '加粗',
      },
    ],
  },
  {
    type: 'select',
    label: '水平对齐',
    name: 'textAlign',
    option: [
      {
        value: 'left',
        label: '左对齐',
      },
      {
        value: 'center',
        label: '居中',
      },
      {
        value: 'right',
        label: '右对齐',
      },
    ],
  },
  {
    type: 'select',
    label: '垂直对齐',
    name: 'textBaseline',
    option: [
      {
        value: 'top',
        label: '顶部对齐',
      },
      {
        value: 'middle',
        label: '居中',
      },
      {
        value: 'bottom',
        label: '底部对齐',
      },
    ],
  },
  {
    type: 'inputNumber',
    label: '行高',
    name: 'lineHeight',
  },
  {
    type: 'select',
    label: '换行',
    name: 'whiteSpace',
    option: [
      {
        value: 'none',
        label: '默认',
      },
      {
        value: 'nowrap',
        label: '不换行',
      },
      {
        value: 'left',
        label: '回车换行',
      },
    ],
  },
  {
    type: 'inputNumber',
    label: '文字宽度',
    name: 'textWidth',
  },
  {
    type: 'inputNumber',
    label: '文字高度',
    name: 'textHeight',
  },
  {
    type: 'inputNumber',
    label: '水平偏移',
    name: 'textLeft',
  },
  {
    type: 'inputNumber',
    label: '垂直偏移',
    name: 'textTop',
  },
  {
    type: 'switch',
    label: '超出省略',
    name: 'ellipsis',
  },
  {
    type: 'textArea',
    label: '文本内容',
    name: 'text',
    rows: 4,
  },
];
