import { TRInput, TRLabel, TRSwitch, TRTable, TRTest, TRSelect } from './SchemaRender';
import type { ReactNode } from 'react';
import type { FormInstance } from 'antd';

export const Assembly_FILIATION = {
  input: TRInput,
  test: TRTest,
  label: TRLabel,
  switch: TRSwitch,
  table: TRTable,
  select: TRSelect,
  // 自定义组件
};

interface formpRrops {
  id: string;
  label: string | ReactNode;
  children: ReactNode;
  rules?: [];
}

export interface Iprops extends formpRrops {
  otherParams: any;
  columns?: [];
  formContext: 'edit' | 'preview';
  form: FormInstance;
  otherAttribute?: object;
}
