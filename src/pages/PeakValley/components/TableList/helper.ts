export interface RecordType {
  column: {
    type?: string;
    code: string;
    otherAttribute?: object;
    name: string;
    editing: boolean;
    optionsProps?: object;
    options?: any[];
  };
  rowIndex: number;
  tdProps?: object;
}
export interface tableType {
  title: string;
  list: any[];
  // mode: 'view' | 'edit';
  columns: RecordType['column'][];
}
export const columns = [
  {
    name: '序号',
    code: 'id',
    width: 30,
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
    options: [
      { title: '时段表一', value: '1' },
      { title: '时段表二', value: '2' },
    ],
    type: 'select',
  },
  {
    name: '时间',
    code: 'choose_time',
    width: 100,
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
  { lock: true, width: 40, code: 'operationDel', align: 'center' },
];
