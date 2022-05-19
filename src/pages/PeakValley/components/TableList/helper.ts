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
  setValidateResult: Function;
  isValidate: number;
  dataRef: any;
  currentIntervalList?: any[];
}
