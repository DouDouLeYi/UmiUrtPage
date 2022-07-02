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
