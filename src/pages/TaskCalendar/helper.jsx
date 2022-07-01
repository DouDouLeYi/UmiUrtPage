const DATE_NUM = {
  month: '1',
  year: '0',
};

export const onHandleFilter = (filterObj) => {
  const params = {};
  Object.assign(params, {
    startTime: filterObj.startTime.valueOf(),
    endTime: filterObj.endTime.valueOf(),
    taskStatus: filterObj.taskTypeList,
    taskType: filterObj.taskStatusList,
    timeType: DATE_NUM[filterObj.dateType],
    regionId: filterObj.regionList,
    farmId: filterObj.farmList,
    userId: filterObj.userList,
  });
  return params;
};
