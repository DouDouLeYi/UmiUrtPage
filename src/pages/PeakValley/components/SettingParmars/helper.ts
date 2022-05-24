import type { RecordType } from '../TableList/helper';

export interface settingParmarsProps {
  loading: boolean;
  allTimeListData: {
    peakValleyTimeBodyList: peakValleyTimeBodyListType[];
    intervalTimeBodyList: any[];
  };
  mode: 'view' | 'edit';
  assetNum?: string;
  setRefresh?: Function;
  onCloseModel?: () => void;
  canCelOk?: () => void;
}
export interface peakValleyTimeBodyListType {
  id: number | string;
  peakValleyTime: Date;
  timeIntervalId: number | string;
  timeIntervalName: string;
}

export const RATETYPE = [
  { title: '尖', value: 'TIP' },
  { title: '峰', value: 'PEAK' },
  { title: '平', value: 'FLAT' },
  { title: '谷', value: 'VALLY' },
];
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
        },
      ],
    },
    type: 'date',
  },
  { width: 40, code: 'operationDel', align: 'center' },
];
//@ts-ignore
export const timeIntervalColumns: RecordType['column'] = [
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
    width: 75,
    editing: true,
    otherAttribute: {
      rules: [
        {
          required: true,
        },
      ],
    },
    options: [
      { title: '尖', value: '尖' },
      { title: '峰', value: '峰' },
      { title: '平', value: '平' },
      { title: '谷', value: '谷' },
    ],
    type: 'select',
  },
  {
    name: '时间',
    code: 'intervalTime',
    width: 85,
    align: 'center',
    editing: true,
    otherAttribute: {
      rules: [
        {
          required: true,
        },
      ],
    },
    type: 'time',
  },
  {
    name: '电价(元)',
    code: 'electricityPrice',
    width: 75,
    align: 'center',
    editing: true,
    otherAttribute: {
      rules: [
        {
          // pattern: /^\d{1,9}(\.\d{1,3})?$/,
          required: true,
        },
      ],
    },
    type: 'number',
  },
  { width: 30, code: 'operationDel', align: 'center' },
];

export const getLastNumber = (arr) => {
  const newarr = arr[arr.length - 1].timeIntervalName.split('');
  return Number(newarr[newarr.length - 1]) + 1;
};
