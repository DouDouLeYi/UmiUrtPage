import request from '#/utils/request';

export async function getRemoteControlData(params) {
  return request('/energystorage/remoteControl/list/asset', {
    method: 'POST',
    data: params,
  });
}
// 数据下发
export async function submitControlData(params) {
  return request('/energystorage/remoteControl/control', {
    method: 'POST',
    data: params,
  });
}
