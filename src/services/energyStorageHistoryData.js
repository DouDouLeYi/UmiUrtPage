// 历史数据查询
import request from '#/utils/request';

/**
 * 根据项目编号及输入内容查询设备信息
 * @param {deptName} 部门名称
 * @param {deptNums} 部门编号
 * @returns
 */
export async function getAssetList(params) {
  return request('/iot-history/historyData/dept/asset/list', {
    method: 'POST',
    data: params,
  });
}

/**
 * 根据搜索条件历史查询数据
 * @param {assetNums} 选中设备编号
 * @param {beginTime} 查询开始时间
 * @param {dataDimension} 可用值:ASSET,DEPT
 * @param {deptNum} 部门编号
 * @param {endTime} 查询结束时间
 * @param {timeDimensionEnum} 时间筛选标准,可用值:actual,one,ten,day
 * @returns
 */
export async function getHistoryDataInfo(params) {
  return request('/iot-history/historyData/info', {
    method: 'POST',
    data: params,
  });
}

/**
 * 历史数据导出
 */
export async function historyExport(params) {
  return request('/iot-history/historyData/history/export', {
    method: 'POST',
    data: params,
    responseType: 'blob',
    getResponse: true,
  });
}

/**
 * 列表单个设备历史数据
 */
export async function historySingleInfo(params) {
  return request('/iot-history/historyData/single/info', {
    method: 'POST',
    data: params,
  });
}
