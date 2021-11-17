// 远程控制
import request from '#/utils/request';

// 请求场站视图
export async function getRemoteControlData(params) {
  return request('/energystorage/remoteControl/list/asset', {
    method: 'POST',
    data: params,
  });
}
