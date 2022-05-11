export { default as SysAssembly } from './sysAssembly';

export interface AssemblyItemDataProps {
  conf: any[];
  name: string;
  rect: { height: number; width: number };
  text: string;
  paddingBottom?: number;
  paddingRight?: number;
  paddingTop?: number;
  attributeList?: any[];
  staticParams?: object;
  initialValue?: object;
  batchaddPens?: boolean;
  handelType?: object;
  filterAttrIdList?: string[];
  span?: number;
  id?: number | string;
}

export interface AssemblyItemProps {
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
}

export interface AssemblyListProps {
  name: string;
  expand: boolean;
  list: AssemblyItemProps[];
}
