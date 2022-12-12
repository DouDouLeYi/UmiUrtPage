export default interface IStationObj {
  contractCapacity: number;
  capacity: number;
  deptName: string;
  deptNum: string;
  equipmentCount: number;
  latitude: number;
  longitude: number;
  weather: string;
  projectType: '风电' | '光伏' | '储能';
  deptType: '风电' | '光伏' | '储能';
  deptState: '1' | '2' | '3'; // 1正常，2故障，3通讯中断
  state: '1' | '0'; // 1 已并网 0 建设中
  reversePowerTime: string;
}

export type TMapObj = {
  safeOperationDay: number;
  projectTotal: number;
  capacityTotal: number[];
  productionDayAll: number[];
  deptPower: {
    all: number;
    fan: number;
    pv: number;
    cn: number;
  };
  chartMap: {
    '0': any[];
    '1': any[];
    '2': any[];
  };
  lineData: object;
};
