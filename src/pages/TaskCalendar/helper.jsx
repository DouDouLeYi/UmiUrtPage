import moment from 'moment';

export const onHandleFilter = (filterObj) => {
  const params = {};
  Object.assign(params, {
    time: moment(params.startTime).format('YYYY-MM-DD'),
    taskStatus: params.taskTypeList,
    taskType: params.taskStatusList,
    timeType: params.dateType,
    regionId: params.regionList,
    farmId: params.farmList,
    userId: params.userList,
  });
  return params;
};
