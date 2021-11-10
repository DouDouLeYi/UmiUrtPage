import request from '#/utils/request';

/**
 * 获取数据权限
 * @param params
 * @returns {Promise<void>}
 */
export async function queryDataPower(params) {
  return request(`/power/dataPower/common/${params}`);
}
