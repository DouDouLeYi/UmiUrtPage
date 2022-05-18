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
  rowKey: string;
  columns: RecordType['column'][];
  setData: Function;
  setValidate: Function;
  isValidate?: boolean;
  currentIntervalList?: any[];
}
