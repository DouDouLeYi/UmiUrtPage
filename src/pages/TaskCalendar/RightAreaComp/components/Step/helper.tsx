export const STEP_LIST = [
  {
    name: '任务创建',
    taskKey: 'TASK_CREATION',
    timeKey: 'creatTime',
  },
  {
    name: '接受任务',
    taskKey: 'TASK_RECEPTION',
    timeKey: 'receiveTime',
  },
  {
    name: '到达现场',
    taskKey: 'ARRIVE_ON_SITE',
    timeKey: 'arriveSiteTime',
  },
  {
    name: '任务完成',
    taskKey: 'TASK_COMPLETED',
    timeKey: 'finishTime',
  },
];

export const INFO_LIST = [
  {
    infoKey: 'taskDes',
    name: '任务描述',
  },
  {
    infoKey: 'treatmentMeasure',
    name: '处理措施',
  },
  {
    infoKey: 'partner',
    name: '工作伙伴',
  },
];

export interface taskDetailType {
  taskFlowTime: Record<string, string>;
  taskDes: string;
  treatmentMeasure: string;
  partner: string;
}
