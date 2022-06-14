export interface Iprops {
  isLoading: boolean;
  tableLoading: boolean;
  initLoding: boolean;
}

export interface taskInfoType {
  list?: any[];
  loading: boolean;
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
