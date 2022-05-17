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
  mode: 'view' | 'edit';
  columns: RecordType['column'][];
}
