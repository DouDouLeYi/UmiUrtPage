import request from '#/utils/request';

/**
 * 点位信息列表
 * @param params
 * @returns {Promise<void>}
 */

export async function listTagType(params) {
  return request('/common-monitor/tagType/listTagType', {
    method: 'POST',
    params,
  });
}

/**
 * 连线图分页搜索
 * @param params
 * @returns {Promise<void>}
 */

export async function listDept(params) {
  return request('/common-monitor/drawInfo/listDept', {
    method: 'POST',
    data: params,
  });
}

/**
 * 连线图编辑回显
 * @param params
 * @returns {Promise<void>}
 */

export async function showLineStyle(params) {
  return request('/common-monitor/drawInfo/showLineStyle', {
    method: 'POST',
    data: params,
  });
}

/**
 * 连线图样式
 * @param params
 * @returns {Promise<void>}
 */

export async function addOrUpdateDrawInfo(params) {
  return request('/common-monitor/drawInfo/addOrUpdateDrawInfo', {
    method: 'POST',
    data: params,
  });
}

/**
 * 根据场站编号获取所有设备信息
 * @param params
 * @returns {Promise<void>}
 */

export async function getDeviceInfoByStationDeptNums(params) {
  return request('/ledger/asset/getDeviceInfoByStationDeptNums', {
    method: 'POST',
    data: params,
  });
}

/**
 * 菜单图标库查询
 * @returns
 */
export async function getMenuIconList() {
  return request('/power/custom/application/getMenuIconList', {
    method: 'GET',
  });
}

/**
 * 获取组合组件
 * @returns
 */
export async function getCutom() {
  const customList = JSON.parse(sessionStorage.getItem('cutom') || '[]');
  return {
    statusCode: '1000',
    data: customList,
  };
}

/**
 * 新建组合组件
 * @returns
 */
export async function setCutom(params) {
  const customList = JSON.parse(sessionStorage.getItem('cutom') || '[]');
  customList.push(params);
  sessionStorage.setItem('cutom', JSON.stringify(customList));
  return {
    statusCode: '1000',
  };
}
