export enum ACTION_TITLE {
  edit = '编辑制图',
  add = '新增制图',
}

export interface DataType {
  jsonText?: string;
  deptNum?: string;
  description?: string;
  id?: number;
}

export const emptyJson = ({ deptName }) => {
  return {
    x: 0,
    y: 0,
    scale: 1,
    origin: { x: 0, y: 0 },
    center: { x: 0, y: 0 },
    paths: {},
    globalData: {},
    partitionData: {},
    locked: 0,
    name: deptName ?? '',
    topologyData: { main: [] },
  };
};
