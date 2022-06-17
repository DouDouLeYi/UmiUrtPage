import { FOOTER_TYPE_OBJ } from '../FullCalendar/helper';

export const TASK_TYPE_TABLE_COL = (type) => {
  let _col = { code: 'area', name: '区域', width: 128 };
  let _colList = [];
  if (type.length) {
    _colList = type.map((item) => {
      return {
        code: item,
        name: FOOTER_TYPE_OBJ[item].title,
      };
    });
  }
  return [_col, ..._colList];
};
