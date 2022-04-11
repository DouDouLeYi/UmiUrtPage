import EventFlow from '@/pages/CentralizedControl/pages/SecondaryPage/EventFlow';
import TableListCom from '@/pages/CentralizedControl/components/TableList';

export const controlCodeHocModal = {
  deviceG0001: {
    Comps: TableListCom,
  },
  eventlimitRun: {
    Comps: TableListCom,
  },
  EventEn: {
    equipmentType: 'EventEn',
    value: '事件',
    SheBei: 'all',
    children: {
      Comps: EventFlow,
    },
    dicUrl: '/common-monitor/common/jobTracking/getAssetWorkTracking',
  },
};

export const eventIdModal = {
  workType: {
    fault: 'fault',
    alert: 'alert',
    defect: 'defect',
    workTicket: 'workTicket',
  },
  assetType: {
    G0001: 'G0001',
    SYZ01: 'SYZ01',
  },
};

export const columns = [
  {
    title: '名称',
    key: 'assetName',
    unit: '',
  },
  {
    title: '运行状态',
    key: 'statusDesc',
    unit: '',
  },
  {
    title: '环境温度',
    key: 'FJ_temp',
    unit: '℃',
  },
  {
    title: '实时风速',
    key: 'FJ_wind_speed',
    unit: 'm/s',
  },
  {
    title: '实际有功功率',
    key: 'FJ_P',
    unit: 'kW',
  },
  {
    title: '日发电量',
    key: 'FJ_power_day',
    unit: 'kWh',
  },
];
