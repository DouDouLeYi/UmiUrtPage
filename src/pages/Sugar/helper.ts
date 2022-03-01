import { getCanvas } from '@/pages/Sugar/candy/utils';
import type { History } from 'history-with-query';
export enum PAGE_TYPE {
  EDIT = 'edit',
  PREVIEW = 'preview',
}

export const EMIT_TYPE = {
  OPEN_MODAL: 'openModal',
  CALL_BACK: 'callBack',
};

export const EMIT_LABEL = {
  [EMIT_TYPE.OPEN_MODAL]: '打开弹框',
  [EMIT_TYPE.CALL_BACK]: '返回',
};
export interface IPageProps {
  history: History;
}

export let previewData: undefined | object = undefined;
export const savePreviewData = (data: undefined | object) => {
  previewData = data;
};
export const handleTopologyData = (obj: any) => {
  const canvasTopology = getCanvas();
  canvasTopology?.open(obj);
};
