export { default as SysAssembly } from './sysAssembly';
export { default as Candy } from './candy';
import type { OPERATION_TYPE } from '@/pages/Sugar/helper';

export interface AssemblyItemDataProps {
  isColon: any;
  isValueLeft: any;
  isAlignLeft: any;
  conf: any[];
  name: string;
  rect: { height: number; width: number };
  text: string;
  paddingBottom?: number;
  paddingRight?: number;
  paddingTop?: number;
  attributeList?: any[];
  staticParams?: any;
  initialValue?: any;
  batchaddPens?: boolean;
  handelType?: any;
  filterAttrIdList?: string[];
  span?: number;
  id?: number | string;
}

export interface AssemblyItemProps {
  isUnit?: boolean;
  isTekstkesto?: boolean;
  isLedger: boolean;
  sid: any; // 拖拽图元时候生产的固定id
  pens: any;
  memberType?: OPERATION_TYPE;
  attributeList: (
    | {
        name: string;
        code: string;
        type: string;
        otherAttribute: {
          rules: { required: boolean; message: string }[];
          otherRules?: Record<any, any>;
        };
        label?: undefined;
        id?: undefined;
        defaultValue?: undefined;
      }
    | {
        name: string;
        code: string;
        type: string;
        label: string;
        otherAttribute: {
          rules: { required: boolean; message: string }[];
          otherRules?: Record<any, any>;
        };
        id: string;
        defaultValue: boolean;
      }
  )[];
  initialValue: any;
  cType?: string;
  iconFamily: string;
  pen: any;
  name: string;
  icon: string;
  type?: string;
  data: AssemblyItemDataProps;
  y: number;
  x: number;
  id?: number | string;
  height: number;
  width: number;
  isNotComponent?: boolean;
  iconLocal: React.ReactNode;
}

export interface AssemblyListProps {
  name: string;
  expand: boolean;
  list: AssemblyItemProps[];
}
