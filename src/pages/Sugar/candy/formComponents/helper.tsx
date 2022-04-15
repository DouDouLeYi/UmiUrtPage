import { TRInput, TRLabel, TRSwitch, TRTable, TRTest, TRSelect } from './SchemaRender';

export const Assembly_FILIATION = {
  input: TRInput,
  test: TRTest,
  label: TRLabel,
  switch: TRSwitch,
  table: TRTable,
  select: TRSelect,
  // 自定义组件
};

export interface Iprops {
  id: string;
  onChangeFormData: Function;
}
