import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';

export async function getEnergyMapData(params) {
  return request('/management-screen/dept/allDeptInfo', {
    method: 'GET',
    data: { ...params },
  });
}

export async function getDeptInfo(params) {
  return request('/management-screen/dept/deptInfo', {
    method: 'POST',
    data: { ...params },
  });
}

export async function queryMapPosition(params) {
  return request('/management-screen/screenLock/query', {
    method: 'GET',
    data: { ...params },
  });
}

export async function initGetMapData(params) {
  let stationData = [];
  let mapPosition = {};
  let taskListObj = {};
  let deptNumList = [];
  const resStationData = await getEnergyMapData(params);
  if (resStationData?.statusCode === HttpCode.SUCCESS) {
    stationData = resStationData.data;
    stationData.length &&
      stationData.forEach((item) => {
        if (params.typeList.includes(item.projectType)) {
          deptNumList.push(item.deptNum);
        }
      });
  }
  const resMapPosition = await queryMapPosition();
  const resTaskList = await getScreenTakList(
    params?.stationNums?.length ? { farmNum: params.stationNums } : { farmNum: deptNumList },
  );
  if (resMapPosition?.statusCode === HttpCode.SUCCESS) {
    mapPosition = resMapPosition?.data?.farmData;
  }
  if (resTaskList?.statusCode === HttpCode.SUCCESS) {
    taskListObj = {
      faultData: resTaskList?.faultData || [],
      otherData: resTaskList?.otherData || [],
    };
  }
  return new Promise((resolve) => {
    return resolve({
      statusCode: HttpCode.SUCCESS,
      data: {
        stationData,
        mapPosition,
        taskListObj,
      },
    });
  });
}

export async function setScreenLock(params) {
  const isLockObj = params?.isLock
    ? { method: 'POST', URL: '/management-screen/screenLock/save' }
    : { method: 'GET', URL: '/management-screen/screenLock/delete' };
  return request(isLockObj.URL, {
    method: isLockObj.method,
    data: params?.data,
  });
}

export async function getScreenTakList(params) {
  return request('/management-screen/screenTask/list', {
    method: 'POST',
    data: { ...params },
  });
}
// --------------- 云集控-----------

/**
 * @description: 所有场站信息
 * @param {*} params
 * @return {*}
 */
export async function queryMenuPhoto(menuCode) {
  return request(`/power/menuPhoto/queryMenuPhoto/${menuCode}`, {
    method: 'GET',
  });
}
/**
 * @description: 所有场站信息
 * @param {*} params
 * @return {*}
 */
export async function allDeptInfo(data, isScreen) {
  const url = isScreen
    ? '/energyStorage-screen/dept/allDeptInfo'
    : '/cloud-monitor/dept/allDeptInfo';
  return request(url, {
    method: 'POST',
    data,
  });
}
/**
 * @description: 查询大屏任务数据
 * @param {*} params
 * @return {*}
 */
export async function getTcreenTaskList(data, isScreen) {
  const url = isScreen ? '/energyStorage-screen/screenTask/list' : '/cloud-monitor/screenTask/list';
  return request(url, {
    method: 'POST',
    data,
  });
}
/**
 * @description: 查询锁定坐标
 * @param {*} params
 * @return {*}
 */
export async function screenLockQuery(isScreen) {
  const url = isScreen
    ? '/energyStorage-screen/screenLock/query'
    : '/cloud-monitor/screenLock/query';
  return request(url, {
    method: 'GET',
  });
}

export const conformCloudmonitor = async (deptNums, menuCode = '') => {
  const isScreen = ['EnergyStorageScreenMonitor'].includes(menuCode);
  return new Promise(async (resolve) => {
    const [res, res1, res2] = await Promise.all([
      allDeptInfo({ deptNumList: deptNums }, isScreen),
      getTcreenTaskList({ farmNum: deptNums }, isScreen),
      screenLockQuery(isScreen),
    ]);
    return resolve({
      statusCode: HttpCode.SUCCESS,
      data: {
        stationData: res?.data ?? [],
        taskListObj: {
          faultData: res1?.faultData || [],
          otherData: res1?.otherData || [],
        },
        mapPosition: res2?.data?.farmData,
      },
    });
  });
};

/**
 * @description: 坐标锁定、删除
 * @param {*} params
 * @return {*}
 */
export async function setScreenLockLock(params) {
  const isLockObj = params?.isLock
    ? { method: 'POST', URL: '/cloud-monitor/screenLock/save' }
    : { method: 'GET', URL: '/cloud-monitor/screenLock/delete' };
  return request(isLockObj.URL, {
    method: isLockObj.method,
    data: params?.data,
  });
}

/**
 * @description: 场站信息
 * @param {*} params
 * @return {*}
 */
export async function getCloudDeptInfo(params, menuCode = '') {
  const isScreen = ['EnergyStorageScreenMonitor'].includes(menuCode);
  return request(
    isScreen ? '/energyStorage-screen/dept/deptInfo' : '/cloud-monitor/dept/deptInfo',
    {
      method: 'POST',
      data: { ...params },
    },
  );
}
