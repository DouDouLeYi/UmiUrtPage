export interface Iprops {
  taskTableList: {
    list: any[];
    pageNum: number;
    total: number;
  };
  filterObj: Object;
}

export interface taskInfoType {
  list?: any[];
  pageNum?: number;
  errMsg?: string;
}
export interface RecordType {
  column: {
    type?: string;
    code: string;
    width?: number;
    otherAttribute?: object;
    name: string;
    align: string;
    lock?: boolean;
    title?: any;
    render?: any;
  };
  rowIndex: number;
  tdProps?: object;
}
export interface clickInfoType {
  row: object;
  clomn: string;
  title: string;
}
export interface pageInfoType {
  pageNum: number;
  pageSize: number;
  total: number;
}
export const TYPE_COLOR: {
  type: '缺陷' | '普通' | '故障' | '巡检';
  bgColor: string;
  color: string;
}[] = [
  {
    type: '缺陷',
    bgColor: 'rgba(255, 159, 10, 0.2)',
    color: '#FF9F0A',
  },
  {
    type: '普通',
    bgColor: 'rgba(24, 160, 251, 0.2)',
    color: '#18A0FB',
  },
  {
    type: '故障',
    bgColor: 'rgba(253, 79, 67, 0.2)',
    color: '#FD4F43',
  },
  {
    type: '巡检',
    bgColor: 'rgba(48, 212, 133, 0.2)',
    color: '#30D485',
  },
];

export const COLUMNS_DATA: {
  name: string;
  code: string;
  align: string;
  width?: number;
}[] = [
  {
    name: '日期',
    code: 'date',
    align: 'center',
  },
  {
    name: '区域',
    code: 'rateName',
    align: 'center',
    width: 200,
  },
  {
    name: '场站',
    code: 'intervalTime',
    align: 'center',
    width: 200,
  },
  {
    name: '任务',
    code: 'electricityPrice',
    align: 'center',
  },
  {
    name: '类型',
    code: 'type',
    align: 'center',
    width: 70,
  },
  {
    name: '状态',
    code: 'status',
    align: 'center',
    width: 110,
  },
  {
    name: '负责人',
    code: 'fuzeren',
    align: 'center',
    width: 70,
  },
  {
    name: '操作',
    code: 'operationDel',
    align: 'center',
    width: 70,
  },
];
