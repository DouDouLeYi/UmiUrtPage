import request, { exportRequest } from '#/utils/request';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import { getDrawData, getDrawJson } from '@/services/index';

// 请求场站视图
export async function stationInformation(url, deptNum) {
  if (url.includes('/energystorage/dept/getDeptView')) {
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
  _.map(res?.alertInfoBodyList || [], (_d) => {
    if (data[_d?.deptNum]) {
      data[_d?.deptNum].list.push({ ..._d });
      data[_d?.deptNum].dataList.push({ ..._d });
    } else {
      data[_d?.deptNum] = { deptNum: _d?.deptNum || '', list: [{ ..._d }], dataList: [{ ..._d }] };
    }
    all.list = [].concat(all?.list || [], [{ ..._d }]);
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
  _.map(res?.dataList || [], (_d) => {
    dataObj[_d?.deptNum] = {};
    _.map(_d?.deptData || [], (_l) => {
      dataObj[_d?.deptNum][_l?.assetType] = { ..._l, status: {} };
      _.map(_l?.stateData || [], (_s) => {
        dataObj[_d?.deptNum][_l?.assetType].status[_s?.manageStatus] = {
          ..._s,
          status: _s?.manageStatus || '',
          statusDesc: _s?.manageStatus || '',
        };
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
  let dataObj = {},
    dataList = [];
  dataList = _.map(res?.dataList || [], (_d) => {
    let slide = { ..._d },
      deptDataList = [];
    _d?.deptDataList?.forEach((d) => {
      deptDataList.push({
        ...d,
        assetInfo: { ...(d?.deviceData || {}), status: d?.deviceData?.manageStatus || '' },
      });
    });
    slide.deptDataList = [...deptDataList];
    dataObj[_d?.deptNum] = { ...slide };
    return slide;
  });
  return {
    ...res,
    data: { ...dataObj },
    dataList,
  };
}

//场站右侧边栏
export async function getStationSide(url, params) {
  return new Promise(async (resolve) => {
    const par = {
      assetNumList: [],
      deptNumList: params?.deptNums || [],
      menuCode: params?.menuCode || '',
    };
    let [res, res1, res2] = await Promise.all([
      getStationINFO({
        modularCode: 'operationIndex',
        ...par,
      }),
      getStationCFD({
        modularCode: 'loadCurve',
        ...par,
      }),
      getStationINFO({
        modularCode: 'DeptMessage',
        ...par,
      }),
    ]);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res.statusCode, message: res.message || '发生未知错误' });
    }
    if (res1?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res1.statusCode, message: res1.message || '发生未知错误' });
    }
    if (res2?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res1.statusCode, message: res1.message || '发生未知错误' });
    }
    let itemInformation = { assetInfo: {}, modelInfo: [] },
      deptOperationIndex = [],
      powerCurve = [];
    res.dataList?.forEach((d) => {
      let dataList = [];
      d?.deptDataList?.forEach((s) => {
        dataList.push({ ...s, code: s?.label || '', val: s?.value || '' });
      });
      deptOperationIndex.push({ ...d, dataList });
    });
    res1.dataList?.forEach((d) => {
      let dataList = [],
        nodeList = [];
      d?.deptData?.curvelist?.forEach((c) => {
        let list = [];
        c?.curveNodeDataList?.forEach((t) => {
          list.push({ ...t, time: t?.title || '' });
        });
        dataList.push({
          ...c,
          ...(c?.curveStyle || {}),
          list,
        });
      });
      d?.deptData?.nowNodeList?.forEach((c) => {
        nodeList.push({
          ...c,
          ...(c?.curveStyle || {}),
          key: c?.label || '',
          val: c?.value || '',
          unit: c?.unitName || '',
        });
      });
      powerCurve.push({ ...d, dataList, nodeList });
    });
    const enumArrKey = ['deptArea'];
    let modalInfo = {};
    res2?.dataList?.forEach((d) => {
      itemInformation.assetInfo.deptCount = itemInformation.assetInfo.deptCount || '0';
      itemInformation.assetInfo.deptCount = String(Number(itemInformation.assetInfo.deptCount) + 1);
      d?.deptDataList?.forEach((dl) => {
        if (!modalInfo[dl?.label]) {
          if (dl?.label === 'deptArea' && params?.disPlay === 1) {
            modalInfo.deptCount = {
              ...dl,
              key: 'deptCount',
              label: 'deptCount',
              description: '总项目数',
              name: '总项目数',
            };
          } else {
            modalInfo[dl?.label] = {
              ...dl,
              key: dl?.label || '',
            };
          }
        }
        if (enumArrKey?.includes(dl?.label)) {
          itemInformation.assetInfo.deptName = itemInformation.assetInfo.deptName || [];
          itemInformation.assetInfo.deptArea = itemInformation.assetInfo.location || [];
          if (!itemInformation.assetInfo.deptArea?.includes(dl?.value)) {
            itemInformation.assetInfo.deptArea.push(dl?.value || '');
          }
          itemInformation.assetInfo.deptName.push(dl?.description || '');
        } else {
          itemInformation.assetInfo[dl?.label] = itemInformation.assetInfo[dl?.label] || '0';
          itemInformation.assetInfo[dl?.label] = (
            Number(itemInformation.assetInfo[dl?.label]) + Number(dl?.value || '0')
          ).toFixed(2);
        }
      });
    });
    itemInformation.modelInfo = Object.values(modalInfo);
    return resolve({
      statusCode: HttpCode.SUCCESS,
      deptOperationIndex,
      powerCurve,
      itemInformation,
    });
  });
}

//单个设备右侧边栏
export async function getEquipmentSide(url, params) {
  return new Promise(async (resolve) => {
    const par = {
      assetNumList: params?.assetNum ? [params?.assetNum] : [],
      deptNumList: [],
      menuCode: params?.menuCode || '',
    };
    let [res, res1, res2] = await Promise.all([
      getStationINFO({
        modularCode: 'assetRealTimeData',
        ...par,
      }),
      getAssetWorkTracking({
        assetNum: params?.assetNum || '',
        eventState: 'notEliminated',
        menuCode: 'EnergyStorageMonitor',
      }),
      getStationINFO({
        modularCode: 'AssetMessage',
        ...par,
      }),
    ]);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res.statusCode, message: res.message || '发生未知错误' });
    }
    if (res1?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res1.statusCode, message: res1.message || '发生未知错误' });
    }
    if (res2?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res1.statusCode, message: res1.message || '发生未知错误' });
    }
    let properMsg = { assetInfo: {}, modelInfo: [] },
      realTime = [],
      workFollow = {};
    res.dataList?.forEach((d) => {
      d?.deptDataList?.forEach((s) => {
        realTime.push({ ...s, code: s?.label || '', val: s?.value || '' });
      });
    });
    res1?.headers?.forEach((h) => {
      if (h?.type === 'energyStoragWorkType' && h?.codeOrder !== 1) {
        workFollow[h?.code] = {
          code: h?.code || '',
          name: h?.desc || '',
          num: 0,
          codeOrder: h?.codeOrder,
          assetNum: params?.assetNum || '',
          dataList: [],
        };
      }
    });
    res1.data?.forEach((d) => {
      workFollow[d?.workType].dataList.push({ ...d });
      workFollow[d?.workType].num += 1;
    });
    res2?.dataList?.forEach((d) => {
      d?.deptDataList?.forEach((dl) => {
        properMsg.assetInfo[dl?.label] = dl?.value || '';
        properMsg.modelInfo.push({ ...dl, key: dl?.label || '' });
      });
    });
    return resolve({
      statusCode: HttpCode.SUCCESS,
      realTime,
      workFollow: Object.values(workFollow)?.sort((a, b) => a?.codeOrder - b?.codeOrder),
      properMsg,
      deptNum: res2?.dataList?.[0]?.deptNum ?? '',
    });
  });
}

//场站右侧运行指标
export async function getStationINFO(params) {
  return request(`/common-monitor/common/listCommonBusinessDatas`, {
    method: 'POST',
    data: params,
  });
}
//场站右侧充放电功率
export async function getStationCFD(params) {
  return request(`/common-monitor/common/listLoadCurves`, {
    method: 'POST',
    data: params,
  });
}
// 工作跟踪
export async function getAssetWorkTracking(params) {
  return request('/common-monitor/common/jobTracking/getAssetWorkTracking', {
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
  return exportRequest(
    url,
    {
      data: params,
    },
    { isDownload: true },
  );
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

export async function getDeviceList(params) {
  return request(`/energyStorage-monitor/asset/childAsset/deviceList`, {
    method: 'POST',
    data: params,
  });
}
/**
 * @description: 二级页获取图片信息
 * @param {*} assetNum 设备编码
 * @return {*}
 */
export async function getFanImgAndAssetPart(assetNum) {
  return request(`/station-monitor/partsAsset/getFanImgAndAssetPart/${assetNum}`, {
    method: 'GET',
  });
}
