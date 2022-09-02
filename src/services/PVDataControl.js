// 设备类型下的树形信息
import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';
import _ from 'lodash';
import { onHandleData } from '@/services/pVStatisticsQuery';

// 左侧场站
export async function getDeviceData(key) {
  return new Promise(async (resolve) => {
    let res = await request(`/asset-control/assetInfo/getDeptData/${key}`, {
      method: 'POST',
    });
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    let dataObj = {};
    let canObj = {};
    let tArr = res?.manageList ?? [];
    if (tArr?.[0]?.label === '总部') {
      tArr = res?.manageList?.[0]?.children;
    }
    const array = onHandleData(tArr, dataObj, canObj);
    return resolve(_.omit({ ...res, dataList: array, dataObj, canObj }, ['manageList']));
  });
}
// 一次接线图
export async function getInitializationData(params) {
  return await request(`/asset-control/drawInfo/initializationData`, {
    method: 'POST',
    data: params,
  });
}
// 风机逆变器
export async function getWindInverterData(params) {
  return await request(`/asset-control/windOrInverter/windInverterData`, {
    method: 'POST',
    data: params,
  });
}
// 操作历史
export async function listRecords(params) {
  return await request(`/asset-control/assetControlRecord/listRecords`, {
    method: 'POST',
    data: params,
  });
}
//校验用户名密码是否正确
export async function checkUserNamePasswd(params) {
  return await request(`/user/user/checkUserNamePasswd`, {
    method: 'POST',
    data: params,
  });
}
//指令下发
export async function assetCoctrol(params) {
  return await request(`/asset-control/control/assetCoctrol`, {
    method: 'POST',
    data: params,
  });
}
//升压站设备校验
export async function boosterStationrVerify(params) {
  return await request(`/asset-control/control/boosterStationrVerify`, {
    method: 'POST',
    data: params,
  });
}
//续订
export async function continueSubscription(topic = '') {
  return await request(`/asset-control-push/connectPush/reConnect/${topic}`, {
    method: 'GET',
  });
}
