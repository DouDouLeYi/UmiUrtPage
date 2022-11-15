export default interface IStationObj {
  capacity: number;
  carbonDioxideCers: number;
  deptName: string;
  deptNum: string;
  deptPower: number;
  deptPowerDay: number;
  deptPowerMonth: number;
  deptPowerYear: number;
  latitude: number;
  longitude: number;
  power: number;
  powerTrans: number;
  saveStandardCoal: number;
  transProductionTime: number;
  treePlantingAmount: number;
  weather: string;
  projectType: '风电' | '光伏' | '储能' | '' | '配电室'; // 风电、光伏
  deptState: '1' | '2' | '3'; // 1正常，2故障，3通讯中断
  deptFlag: string;
  useDeptFlag: boolean;
}
