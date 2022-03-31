import request from '#/utils/request';

/**
 * 点位信息列表
 * @param params
 * @returns {Promise<void>}
 */

interface TagTypeRequest {
  model?: string;
  tagFlag?: string;
}
export async function listTagType(params: TagTypeRequest) {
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

interface ListDeptRequest {
  currentPage: number;
  size: number;
  deptNum?: string;
}
export async function listDept(params: ListDeptRequest) {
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

interface LinePageStyle {
  deptNum?: string;
  id?: number;
}
export async function showLineStyle(params: LinePageStyle) {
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

interface DrawInfo {
  deptNum?: string;
  description?: string;
  id?: number;
  jsonText?: string;
}
export async function addOrUpdateDrawInfo(params: DrawInfo) {
  return request('/common-monitor/drawInfo/addOrUpdateDrawInfo', {
    method: 'POST',
    data: params,
  });
}
