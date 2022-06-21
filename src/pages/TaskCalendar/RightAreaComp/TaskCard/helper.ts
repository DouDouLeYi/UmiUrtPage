import type { clickInfoType } from '../helper';

export interface cardType {
  clickInfo: clickInfoType;
  setClickInfo: Function;
}

export interface echartsDataType {
  list: number[];
  total: number;
}
