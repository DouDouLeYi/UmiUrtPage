import React from 'react';
import { getCanvas } from '@/pages/Sugar/candy/utils';
import type { History } from 'history-with-query';
import UserConfig from '@/pages/Sugar/config';

export enum PAGE_TYPE {
  EDIT = 'edit',
  PREVIEW = 'preview',
}

export const EMIT_TYPE = {
  OPEN_MODAL: 'openModal',
  CALL_BACK: 'callBack',
};

export const EMIT_LABEL = {
  [EMIT_TYPE.OPEN_MODAL]: '切换分图',
  [EMIT_TYPE.CALL_BACK]: '返回',
};
export interface IPageProps {
  history: History;
  response: any;
  isControl?: boolean;
  globalData?: any;
  onControlChange?: (params: any) => void;
  getData: (params: any) => void;
}
interface IPensDataProps {
  typeName: string;
}
export interface IPensSlideProps {
  id: number;
  data: IPensDataProps;
  name: string;
  icon: string;
  text: string;
  iconColor?: string;
  value?: string;
}

export let previewData: undefined | Record<any, any> = undefined;
export const savePreviewData = (data: undefined | object) => {
  previewData = data;
  window.previewData = data;
};

export let fileTempData: undefined | Record<any, any> = undefined;
export const saveFileTempData = (data: undefined | object) => {
  if (data) fileTempData = { ...fileTempData, ...data };
  else fileTempData = data;
};

export const handleTopologyData = (obj: any) => {
  const canvasTopology = getCanvas();
  canvasTopology?.open(obj);
};

export const ICON_ENUM = {
  icondianyahuganqi: '\ue801',
  iconbaoxiankaiguan: '\ue815',
  'iconjiedikaiguan-duankai': '\ue808',
  'iconjiedikaiguan-bihe': '\ue809',
  'icondaozha-duankai': '\ue810',
  'icondaozha-bihe': '\ue811',
  'iconshoucheshiduanluqi-duankai': '\ue806',
  'iconshoucheshiduanluqi-bihe': '\ue807',
  'icongudingshiduanluqi-duankai': '\ue804',
  'icongudingshiduanluqi-bihe': '\ue805',
  'icongelishouche-kaiwei': '\ue817',
  iconfangdianjiange: '\ue816',
  'icongelishouche-hewei': '\ue818',
  icondianrongqi: '\ue819',
  icondiankangqi: '\ue820',
  iconjiedibian: '\ue821',
  icondianyahuganqi2: '\ue822',
  iconSVG: '\ue823',
  iconbileiqi2: '\ue824',
  icongaojing: '\ue825',
  iconzhubian1: '\ue826',
  iconzhubian2: '\ue827',
  iconyouzaitiaoyabianyaqixia: '\ue641',
  iconyouzaitiaoyabianyaqishang: '\ue640',
  x: 123,
};

export const ICON_COLOR_ENUM = {
  true: '#FF0000',
  false: '#00FF00',
  null: '#808080',
};

export enum FOLDER_TYPE {
  ADD_FOLDER = 'ADD_FOLDER', // 添加文件夹
  EDIT_FOLDER = 'EDIT_FOLDER', // 修改文件夹
  ADD_CUSTOM = 'ADD_CUSTOM', // 添加组件
  EDIT_CUSTOM = 'EDIT_CUSTOM', // 修改组件
}

// 封装图元、单元类别
export enum OPERATION_TYPE {
  PRIMITIVES = 'PRIMITIVES',
  UNIT = 'UNIT',
  DIAGRAM = 'DIAGRAM',
  CONTROL = 'CONTROL',
}
export const config = new UserConfig();
export const ConfigContext = React.createContext<UserConfig>(config);
