import request from '#/utils/request';

export async function getDeptType(params = {}, url = '/iot-history/historyData/dept/type') {
  return request(url, {
    method: 'POST',
    data: params,
  });
}

export async function getDeptList(params, url = '/iot-history/historyData/item/show') {
  return request(url, {
    method: 'POST',
    data: params,
  });
}
