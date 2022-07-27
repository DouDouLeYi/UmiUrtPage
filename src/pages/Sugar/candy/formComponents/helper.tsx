import {
  TRInput,
  TRLabel,
  TRSwitch,
  TRTable,
  TRSelect,
  TRStep,
  TRCanvas,
  TRColor,
  TRTreeSelect,
  TRRadio,
  TRDivider,
  TRImg,
  TRButton,
  TRText,
  TRTabs,
  TRInputNumber,
  TRDatePicker,
  TRCascader,
} from './SchemaRender';
import type { ReactNode } from 'react';
import type { FormInstance } from 'antd';

export const Assembly_FILIATION = {
  input: TRInput,
  label: TRLabel,
  switch: TRSwitch,
  table: TRTable,
  select: TRSelect,
  trstep: TRStep,
  trtable: TRTable,
  trCanvas: TRCanvas,
  trcolor: TRColor,
  treeSelect: TRTreeSelect,
  radio: TRRadio,
  divider: TRDivider,
  img: TRImg,
  button: TRButton,
  text: TRText,
  tabs: TRTabs,
  inputNumber: TRInputNumber,
  datePicker: TRDatePicker,
  cascader: TRCascader,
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
  columns?: any[];
  operation?: string;
  formContext: 'edit' | 'preview';
  form: FormInstance;
  otherAttribute?: OtherAttribute;
  span?: number;
  type: string;
  typeFake?: string;
  value?: any;
  disabled?: any;
  format?: string;
}
