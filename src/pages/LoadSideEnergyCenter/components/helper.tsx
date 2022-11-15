import _ from 'lodash';
import { history } from 'umi';
import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper';

export const getRoundDecimal = (num: number, decimal: number = 2) => {
  if (_.isNil(num)) {
    return 0;
  }
  if (_.isInteger(num)) {
    return num;
  }
  return _.round(num, decimal);
};

const TURN_PAGE_URL = {
  光伏: '/photovoltaic/PVMonitor',
  风电: '/photovoltaic/CenterMonitor',
  储能: '/ProjectMonitor',
};

const JUMP_CONTORL_URL = {
  光伏: '/photovoltaic/CenterMonitor',
  风电: '/photovoltaic/CenterMonitor',
};

export const turnToPage = (type: string, deptNum: string, menuCode: string) => {
  let obj = {};
  if (MENU_TYPE_CODE.GREEN_CERTIFI_CENTER === menuCode) {
    return;
  }
  switch (menuCode) {
    case MENU_TYPE_CODE.ENERAY_CENTER:
      obj = { ...TURN_PAGE_URL };
      break;
    case MENU_TYPE_CODE.CLOUD_CONTROL:
      obj = { ...JUMP_CONTORL_URL };
      break;
    default:
      obj = { ...TURN_PAGE_URL };
      break;
  }
  try {
    const replacePath = history.location.pathname;
    const url = window.location.href?.replace(replacePath, `${obj[type]}?qid=${deptNum}`);
    window.open(url);
  } catch (error) {}
};
