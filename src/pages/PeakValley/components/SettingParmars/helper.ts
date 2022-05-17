export interface settingParmarsProps {
  timeInterval: any[];
  loading: boolean;
  timeZoneList: any[];
  mode: 'view' | 'edit';
  onCloseModel?: () => void;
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
    code: 'time_table',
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
    code: 'choose_time',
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
    code: 'rate',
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
      { title: '尖', value: '1' },
      { title: '峰', value: '2' },
      { title: '谷', value: '3' },
      { title: '平', value: '4' },
    ],
    type: 'select',
  },
  {
    name: '时间',
    code: 'choose_time',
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
    code: 'electrovalence',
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

export const getNextNumber = (arr: any[]) => {
  const _number: any[] = [];
  arr.forEach((item) => {
    const _arr = item.name.split('');
    const number = _arr.splice(-1);
    _number.push(Number(number));
  });
  _number.sort((a, b) => a - b);
  return _number.slice(-1)[0] + 1;
};
