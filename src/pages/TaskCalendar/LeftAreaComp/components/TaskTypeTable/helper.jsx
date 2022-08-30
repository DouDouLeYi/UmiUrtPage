import _ from 'lodash';
import moment from 'moment';
import { FOOTER_TYPE_OBJ } from '../FullCalendar/helper';

export const TASK_TYPE_TABLE_COL = (type) => {
  let _col = { code: 'area', name: '区域', width: 128 };
  let countCol = { code: 'countAll', name: '总计', align: 'center' };
  let _colList = [];
  if (type.length) {
    _colList = type.map((item) => {
      return {
        code: item,
        name: FOOTER_TYPE_OBJ[item].title,
        align: 'center',
      };
    });
  }
  return [_col, ..._colList, countCol];
};

export const getTaskListByFilter = (filterObj, originData) => {
  const { startTime, endTime, dateType } = filterObj;
  // 过滤data空数据
  if (_.isEmpty(originData)) {
    return [];
  } else {
    if (dateType === 'month') {
      if (startTime.isSame(endTime, 'day')) {
        return originData.filter((item) => {
          return item.date && item.date === startTime.format('YYYY-MM-DD') && !_.isEmpty(item.data);
        });
      } else {
        return originData.filter(
          (item) =>
            item.date &&
            moment(item.date).format('YYYY-MM') === startTime.format('YYYY-MM') &&
            !_.isEmpty(item.data),
        );
      }
    } else {
      return originData.filter((item) => {
        return item.date && item.date === startTime.format('YYYY-MM') && !_.isEmpty(item.data);
      });
    }
  }
};

/**
 * @description 数组去重
 * @export
 * @param {*} arr
 * @returns {*}
 */
export function distinctArr(arr, mapKey) {
  const newArray = [];
  const newMap = new Map();
  if (!arr.length) return [];
  for (let i = 0, len = arr.length; i < len; i++) {
    if (!newMap.has(arr[i][mapKey])) {
      newMap.set(arr[i][mapKey], 1);
      newArray.push(arr[i]);
    }
  }
  return newArray;
}
