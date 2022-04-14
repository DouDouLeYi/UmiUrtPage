export interface ITrModel {
  title?: string;
  props: IProps[];
}
export interface IProps {
  id: string;
  cType?: string;
  data?: IData[];
}
export interface IData {
  label?: string;
  name: string;
  required: boolean;
}

export enum TianRunEnum {
  'typeName' = '类型',
  'deviceId' = '设备编号',
  'tagName' = '点位名称',
  '_typename' = '点位类别',
}
