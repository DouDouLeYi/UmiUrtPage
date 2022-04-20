import {
  TRInput,
  TRLabel,
  TRSwitch,
  TRTable,
  TRSelect,
  TRStep,
  TRCanvas,
  TRColor,
} from './SchemaRender';
import type { ReactNode } from 'react';
import type { FormInstance } from 'antd';
import { Color } from './SchemaRender/TRColor';

export const Assembly_FILIATION = {
  input: TRInput,
  label: TRLabel,
  switch: TRSwitch,
  table: TRTable,
  select: TRSelect,
  trstep: TRStep,
  trtable: TRTable,
  trCanvas: TRCanvas,
  trcolor: TRColor, // 纯组件，在外包裹FormItem
  color: Color, // Form表单包裹
  // 自定义组件
};

interface formpRrops {
  id: string;
  label: string | ReactNode;
  children: ReactNode;
  rules?: [];
}
type OtherAttribute = Record<string, any>;
export interface Iprops extends formpRrops {
  otherParams: any;
  columns?: [];
  operation?: string;
  formContext: 'edit' | 'preview';
  form: FormInstance;
  otherAttribute?: OtherAttribute;
}
