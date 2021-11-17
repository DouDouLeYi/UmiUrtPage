import request from '#/utils/request';

export async function getDeptType(params = {}) {
  return request('/iot-history/historyData/dept/type', {
    method: 'POST',
    data: params,
  });
}

export async function getDeptList(params) {
  return request('/iot-history/historyData/item/show', {
    method: 'POST',
    data: params,
  });
}
