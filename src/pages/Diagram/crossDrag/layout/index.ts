import deviceLayout, { pvConf } from './deviceLayout';
import battery from './battery';
import tagUnit from './tagUnit';
import _ from 'lodash';
import { commonAttr } from '@/pages/Sugar/candy/core/assembly/helper';

export const overallLayout = (pen, isDrag) => {
  // @ts-ignore 光伏配置
  if (pen?.penType?.includes('pv')) {
    if (isDrag) {
      return pvConf(pen);
    }
    return {
      ...deviceLayout(pen),
      column: [
        ...commonAttr({
          otherAttribute: {
            allowClear: true,
            rules: [{ required: true, message: '请选择设备编号' }],
          },
        }),
      ],
    };
  }
  if (_.includes(['battery'], pen.name)) {
    return battery(pen);
  } else if (_.includes(['tagUnit'], pen.name)) {
    return tagUnit(pen);
  } else {
    return deviceLayout(pen);
  }
};
