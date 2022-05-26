export interface stationListType {
  deptNum: string;
  deptName: string;
  assetList: facilityType[];
}
export interface facilityType {
  assetName: string;
  assetNum: string;
}
