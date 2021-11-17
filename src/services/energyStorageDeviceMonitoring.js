// 设备监控
import request from '#/utils/request';

// 二级告警列表
export async function AlertList(params) {
  return request('/pv-control/alert/info', {
    method: 'POST',
    data: params,
  });
}

// 获取场站总值
export async function getDeptNum(params) {
  return request('/energystorage/dept/total/num/val', {
    method: 'POST',
    data: params,
  });
}

// 电池系统设备列表
export async function getChildBatAsset(params) {
  return request('/energystorage/asset/list/dept/asset/childBatAsset', {
    method: 'POST',
    data: params,
  });
}

// 一体机设备列表
export async function getChildAllOneAsset(params) {
  return request('/energystorage/asset/list/dept/asset/childAllOneAsset', {
    method: 'POST',
    data: params,
  });
}
