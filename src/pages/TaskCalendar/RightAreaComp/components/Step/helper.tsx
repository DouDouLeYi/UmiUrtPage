import type { Moment } from 'moment';

export const STEP_LIST = [
  {
    name: '任务创建',
    taskKey: 'TASK_CREATION',
  },
  {
    name: '接收任务',
    taskKey: 'TASK_RECEPTION',
  },
  {
    name: '开始工作',
    taskKey: 'ARRIVE_ON_SITE',
  },
  {
    name: '完成工作',
    taskKey: 'TASK_COMPLETED',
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
