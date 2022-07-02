import type { Moment } from 'moment';

export const STEP_LIST = [
  {
    name: '任务创建',
    taskKey: '0',
  },
  {
    name: '接收任务',
    taskKey: '1',
  },
  {
    name: '开始工作',
    taskKey: '2',
  },
  {
    name: '工作完成',
    taskKey: '3',
  },
];

export const INFO_LIST = [
  {
    infoKey: 'taskDesc',
    name: '任务描述',
  },
  {
    infoKey: 'handlerWay',
    name: '处理措施',
  },
  {
    infoKey: 'partner',
    name: '工作伙伴',
  },
];

export interface taskDetailType {
  data: {
    userName: string;
    time: Moment;
    taskApproval: string;
  }[];
  taskDesc: string;
  handlerWay: string;
  partner: string;
}
