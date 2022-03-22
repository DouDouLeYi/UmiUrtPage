import { STATIC_PARAMS } from '@/pages/Centralized/helper';
import EventFlow from '@/pages/Centralized/AirForce/components/EventFlow';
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
    Comps: EventFlow,
    SheBei: STATIC_PARAMS.STATIC_ALL,
    eventState: STATIC_PARAMS.STATIC_NOTELIMINATED,
    dicUrl: '/new-control/secondary/console',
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
    key: 'realState',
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
