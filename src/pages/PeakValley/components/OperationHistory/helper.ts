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
export interface TimeLineDataType {
  time: string;
  isShow: boolean;
  recordList: {
    userName: string;
    issueTime: any;
    issueRecordId: string | number;
  }[];
}
