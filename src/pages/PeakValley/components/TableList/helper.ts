export interface RecordType {
  column: {
    type?: string;
    code: string;
    width?: string | number;
    otherAttribute?: object;
    name: string;
    align: string;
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
  rowKey: string;
  columns: RecordType['column'][];
}
