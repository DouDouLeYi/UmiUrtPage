import moment from 'moment';

const DATE_NUM = {
  month: '1',
  year: '0',
};

export const DATE_STRING = (type) => {
  const typeObj = {
    1: 'month',
    0: 'year',
  };
  return typeObj[type];
};

export const onHandleFilter = (filterObj) => {
  const params = {};
  Object.assign(params, {
    startTime: filterObj.startTime.valueOf(),
    endTime: filterObj.endTime.valueOf(),
    taskType: filterObj.taskTypeList,
    taskStatus: filterObj.taskStatusList,
    timeType: DATE_NUM[filterObj.dateType],
    regionId: filterObj.regionList,
    farmId: filterObj.farmList,
    userId: filterObj.userList,
  });
  return params;
};

export const onHandleFilterCalendar = (filterObj) => {
  const params = onHandleFilter(filterObj);
  let startTime = filterObj.startTime;
  let endTime = filterObj.endTime;
  if (params.timeType === '1') {
    startTime = moment(params.startTime).startOf('month').subtract(7, 'days').valueOf();
    endTime = moment(params.startTime).endOf('month').add(15, 'days').valueOf();
    Object.assign(params, { startTime, endTime });
  } else {
    startTime = moment(params.startTime).startOf('year').valueOf();
    endTime = moment(params.startTime).endOf('year').valueOf();
    Object.assign(params, { startTime, endTime });
  }
  return params;
};
