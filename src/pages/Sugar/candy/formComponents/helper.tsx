import type { ReactNode } from 'react';
import { TRInput, TRLabel, TRSwitch, TRTable, TRTest } from './SchemaRender';

export const Assembly_FILIATION = {
  input: TRInput,
  test: TRTest,
  label: TRLabel,
  switch: TRSwitch,
  table: TRTable,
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
  form: React.ReactDOM;
}
