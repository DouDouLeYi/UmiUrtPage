export interface settingParmarsProps {
  loading: boolean;
  allTimeListData: {
    peakValleyTimeBodyList: peakValleyTimeBodyListType[];
    intervalTimeBodyList: any[];
  };
  mode: 'view' | 'edit';
  onCloseModel?: () => void;
}
export interface peakValleyTimeBodyListType {
  id: number | string;
  peakValleyTime: Date;
  timeIntervalId: number | string;
  timeIntervalName: string;
}
export const handelColumns = (options: { title: string; value: string }[]) => [
  {
    name: '序号',
    code: 'id',
    width: 35,
    align: 'center',
    editing: false,
  },
  {
    name: '时段表',
    code: 'timeIntervalName',
    align: 'center',
    width: 100,
    editing: true,
    otherAttribute: {
      rules: [
        {
          required: true,
          message: `请选择时段表`,
        },
      ],
    },
    options: options,
    type: 'select',
  },
  {
    name: '时间',
    code: 'peakValleyTime',
    width: 100,
    align: 'center',
    editing: true,
    otherAttribute: {
      rules: [
        {
          required: true,
          message: `请选择时间`,
        },
      ],
    },
    type: 'date',
  },
  { width: 40, code: 'operationDel', align: 'center' },
];

export const timeIntervalColumns = [
  {
    name: '序号',
    code: 'id',
    width: 35,
    align: 'center',
    editing: false,
  },
  {
    name: '费率',
    code: 'rateName',
    align: 'center',
    width: 60,
    editing: true,
    otherAttribute: {
      rules: [
        {
          required: true,
          message: `请选择费率`,
        },
      ],
    },
    options: [
      { title: '尖', value: 'TIP' },
      { title: '峰', value: 'PEAK' },
      { title: '谷', value: 'FLAT' },
      { title: '平', value: 'VALLY' },
    ],
    type: 'select',
  },
  {
    name: '时间',
    code: 'intervalTime',
    width: 95,
    align: 'center',
    editing: true,
    otherAttribute: {
      rules: [
        {
          required: true,
          message: `请选择时间`,
        },
      ],
    },
    type: 'time',
  },
  {
    name: '电价(元)',
    code: 'electricityPrice',
    width: 80,
    align: 'center',
    editing: true,
    otherAttribute: {
      rules: [
        {
          required: true,
          message: `请输入电价`,
        },
      ],
    },
    type: 'number',
  },
  { lock: true, width: 30, code: 'operationDel', align: 'center' },
];
