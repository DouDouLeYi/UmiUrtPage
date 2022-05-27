import type { peakValleyTimeBodyListType } from '../SettingParmars/helper';

export interface operationHistoryType {
  stationList: any[];
  allTimeListData: {
    peakValleyTimeBodyList: peakValleyTimeBodyListType[];
    intervalTimeBodyList: any[];
  };
  selectChilren: any[];
  stationCode: string;
  assetNum: string;
}
