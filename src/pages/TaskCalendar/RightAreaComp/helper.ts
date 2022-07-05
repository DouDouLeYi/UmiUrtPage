export interface Iprops {
  taskTableList: {
    list: any[];
    currentPage: number;
    page: number;
    total: number;
  };
  filterObj: any;
  buttonPermissions: any[];
  callBackFresh: () => void;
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
  row: {
    completeUserName: string;
    farmId: number;
    farmName: string;
    id: number;
    late: boolean;
    regionId: string;
    regionName: string;
    status: string;
    statusDesc: string;
    operatorId: string;
  };
  clomn: string;
  title: string;
}
export interface pageInfoType {
  currentPage: number;
  size: number;
  page: number;
  total: number;
}
export const TYPE_COLOR: {
  type: '缺陷' | '普通' | '故障' | '巡检';
  bgColor: string;
  color: string;
  taskType: string;
}[] = [
  {
    taskType: 'FH_QX_TASK',
    type: '缺陷',
    bgColor: 'rgba(255, 159, 10, 0.2)',
    color: '#FF9F0A',
  },
  {
    type: '普通',
    taskType: 'FH_PT_TASK',
    bgColor: 'rgba(24, 160, 251, 0.2)',
    color: '#18A0FB',
  },
  {
    type: '故障',
    taskType: 'FH_GZ_TASK',
    bgColor: 'rgba(253, 79, 67, 0.2)',
    color: '#FD4F43',
  },
  {
    type: '巡检',
    taskType: 'FH_XJ_TASK',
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
    code: 'createAtTime',
    align: 'center',
  },
  {
    name: '区域',
    code: 'regionName',
    align: 'center',
    width: 180,
  },
  {
    name: '场站',
    code: 'farmName',
    align: 'center',
    width: 180,
  },
  {
    name: '任务',
    code: 'taskName',
    align: 'center',
    width: 140,
  },
  {
    name: '类型',
    code: 'taskType',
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
    code: 'operatorName',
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
