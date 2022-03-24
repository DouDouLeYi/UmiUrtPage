import EventFlow from '@/pages/CentralizedControl/pages/SecondaryPage/EventFlow';
import TableListCom from '@/pages/CentralizedControl/components/TableList';

export const controlCodeHocModal = {
  G0001: {
    Comps: TableListCom,
  },
  limitRun: {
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
  eventType: {
    14: 'fault',
    17: 'alert',
    20: 'defect',
    23: 'workTicket',
  },
};

export const columns = [
  {
    title: '名称',
    key: 'name',
    unit: '',
  },
  {
    title: '运行状态',
    key: 'statusDesc',
    unit: '',
  },
  {
    title: '环境温度',
    key: 'WT1',
    unit: '℃',
  },
  {
    title: '实时风速',
    key: 'WT2',
    unit: 'm/s',
  },
  {
    title: '实际有功功率',
    key: 'WT51',
    unit: 'kW',
  },
  {
    title: '日发电量',
    key: 'WT3',
    unit: 'kWh',
  },
];
