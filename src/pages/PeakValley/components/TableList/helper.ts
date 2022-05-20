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
  isValidate: number;
  dataRef?: any;
  setData: Function;
  setReslut: Function;
  currentIntervalList?: any[];
}
