import _ from 'lodash';
import { OnHistory } from '#/utils/interactive';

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
  风电: '/photovoltaic/StationMonitor',
  储能: '/ProjectMonitor',
};

export const turnToPage = (type: string, deptNum: string) => {
  const obj = { ...TURN_PAGE_URL };
  try {
    if (deptNum) {
      OnHistory({
        // @ts-ignore
        path: obj[type],
        params: {
          qid: deptNum,
        },
        openType: 0,
      });
    }
  } catch (error) {}
};
