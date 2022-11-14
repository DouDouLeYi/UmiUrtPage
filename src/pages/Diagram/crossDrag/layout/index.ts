import deviceLayout from './deviceLayout';
import battery from './battery';
import tagUnit from './tagUnit';
import _ from 'lodash';

export const overallLayout = (pen) => {
  if (_.includes(['battery'], pen.name)) {
    return battery(pen);
  } else if (_.includes(['tagUnit'], pen.name)) {
    return tagUnit(pen);
  } else {
    return deviceLayout(pen);
  }
};
