import request from '#/utils/request';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';

// 请求场站视图
export async function stationInformation(url, deptNum) {
  if (url.includes('energystorage/dept/getDeptView')) {
    return new Promise(async (resolve) => {
      let res = await request(url + deptNum);
      if (res?.statusCode !== HttpCode.SUCCESS) {
        return resolve(res);
      }
      return resolve({
        ...res,
        data: _.unionBy(res.data ?? [], 'deptViewType'),
      });
    });
  }
  return request(url + deptNum);
}

// 首页头部告警
export async function getDeptHeaderAlertData(url = '', params) {
  let res = await request(url, {
    method: 'POST',
    data: params,
  });
  let data = {},
    all = {};
  _.map(res?.data || [], (_d) => {
    data[_d?.deptNum] = { ..._d };
    data[_d?.deptNum].list = [].concat(_d?.dataList);
    all.list = [].concat(all?.list || [], _d?.dataList || []);
  });
  data.all = { ...(all || {}) };
  return {
    ...res,
    data: { ...(data || {}) },
  };
}

//首页场站筛选接口
export async function getDeptPartData(url = '', params) {
  let dataObj = {};
  let res = await request(url, {
    method: 'POST',
    data: params,
  });
  _.map(res?.data || [], (_d) => {
    dataObj[_d?.deptNum] = {};
    _.map(_d?.dataList || [], (_l) => {
      dataObj[_d?.deptNum][_l?.assetType] = { ..._l, status: {} };
      _.map(_l?.stateData || [], (_s) => {
        dataObj[_d?.deptNum][_l?.assetType].status[_s?.status] = { ..._s };
      });
    });
  });
  return {
    ...res,
    data: { ...(dataObj || {}) },
  };
}

// 场站列表
export async function getDeptSiteData(url = '', params) {
  let res = await request(url, {
    method: 'POST',
    data: params,
  });
  let dataObj = {};
  _.map(res?.data || [], (_d) => {
    dataObj[_d?.deptNum] = { ..._d };
  });
  return {
    ...res,
    data: { ...dataObj },
    dataList: res?.data || [],
  };
}

//场站右侧边栏
export async function getStationSide(url, params) {
  return request(`/${url}/dept/info`, {
    method: 'POST',
    data: params,
  });
}

//单个设备右侧边栏
export async function getEquipmentSide(url, params) {
  return request(`/${url}/asset/info`, {
    method: 'POST',
    data: params,
  });
}

// 二级页面设备子列表
export async function getChildAsset(url, params) {
  return request(`/${url}/asset/list/dept/asset/childAsset`, {
    method: 'POST',
    data: params,
  });
}

// 二级页面实时数据
export async function getRealTimeData(url, params) {
  return request(`/${url}/asset/secondPage/info`, {
    method: 'POST',
    data: params,
  });
}

// 二级页面资产信息
export async function getSecondaryInformation(url, params) {
  return request(`/${url}/asset/list/dept/asset/device/secondaryInformation`, {
    method: 'POST',
    data: params,
  });
}

// 二级页面工作跟踪
export async function getWorkFlow(url, params) {
  return request(`/${url}/alert/asset`, {
    method: 'POST',
    data: params,
  });
}

// 二级系统告警类型
export async function AlertType(url, params) {
  return request(url, {
    method: 'POST',
    data: params,
  });
}

// 二级告警列表
export async function AlertList(url, params) {
  return request(url, {
    method: 'POST',
    data: params,
  });
}

// 二级告警按钮
export async function AlertListEdit(url, params) {
  return request(url, {
    method: 'POST',
    data: params,
  });
}

// 二级告警导出
export async function AlertExport(url, params) {
  return request(url, {
    method: 'POST',
    data: params,
    responseType: 'blob',
    getResponse: true,
  });
}

// 搜索记录
export async function getHistoryRecord(params, url = '/iot-history/historyData/getHistoryRecord') {
  return request(url, {
    method: 'POST',
    data: params,
  });
}

export async function insertHistoryRecord(
  params,
  url = '/iot-history/historyData/insertHistoryRecord',
) {
  return request(url, {
    method: 'POST',
    data: params,
  });
}

export async function deleteHistoryRecord(
  params,
  url = '/iot-history/historyData/deleteHistoryRecord',
) {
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

export async function getSearchList(params, url = '/iot-history/historyData/dept/count/detail') {
  return request(url, {
    method: 'POST',
    data: params,
  });
}
