export interface renderFormItemOptionsType {
  name: string;
  label: string;
  type: 'inputNumber' | 'colorPick' | 'selectLine' | 'switch' | 'select';
  initialValue?: string | number;
  placeholder?: string;
  max?: number;
  min?: number;
  initialColor?: string;
  option?: { value: string | number; label: string }[];
  renderOtherItem?: Record<string, renderFormItemOptionsType[]>;
}
export const renderFormItemOptions: renderFormItemOptionsType[] = [
  {
    type: 'inputNumber',
    label: '时长（ms）',
    name: 'duration',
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
    name: '1',
    label: '进度颜色',
    initialColor: '#ee3f4d',
  },
  { type: 'selectLine', name: '2', label: '线条样式' },
  {
    type: 'inputNumber',
    label: '线条宽度',
    name: '3',
    placeholder: 'px',
  },
  {
    type: 'inputNumber',
    label: '线条偏移',
    name: '4',
    placeholder: 'px',
  },
  {
    type: 'inputNumber',
    label: '透明度',
    name: '5',
    placeholder: '(0-1)',
    max: 1,
    min: 0,
  },
  {
    type: 'switch',
    label: '显示',
    name: '6',
  },
  {
    type: 'select',
    label: '线条渐变',
    name: '7',
    option: [
      {
        value: 'none',
        label: '无',
      },
      {
        value: 'line',
        label: '线性渐变',
      },
    ],
  },
  {
    type: 'colorPick',
    name: '8',
    label: '颜色',
    initialColor: '#ee3f4d',
  },
  {
    type: 'select',
    label: '背景',
    name: 'bkType',
    initialValue: 0,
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
          name: '9',
          label: '背景颜色',
          initialColor: '#ee3f4d',
        },
      ],
      linear: [
        {
          type: 'colorPick',
          name: '10',
          label: '开始颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'colorPick',
          name: '11',
          label: '结束颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'inputNumber',
          label: '渐变角度',
          name: '12',
        },
      ],
      radial: [
        {
          type: 'colorPick',
          name: '13',
          label: '开始颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'colorPick',
          name: '14',
          label: '结束颜色',
          initialColor: '#ee3f4d',
        },
        {
          type: 'inputNumber',
          label: '渐变半径',
          name: '15',
        },
      ],
    },
  },
];
