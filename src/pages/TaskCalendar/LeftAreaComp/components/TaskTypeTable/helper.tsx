export const TASK_TYPE_TABLE_COL = [
  { code: 'area', name: '区域', width: 133 },
  { code: 'fault', name: '故障', width: 63 },
  { code: 'defect', name: '缺陷', width: 63 },
  { code: 'ordinary', name: '普通', width: 63 },
  { code: 'inspection', name: '巡检', width: 63 },
].map((item) => ({ ...item, align: 'left' }));
