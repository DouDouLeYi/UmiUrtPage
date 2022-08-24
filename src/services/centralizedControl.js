import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';

// TODO 调试
export async function tiaoShiList(params) {
  return request('/common-monitor/webBusinessConfig/list', {
    method: 'POST',
    data: params,
  });
}
export async function tiaoShiEdit(params) {
  return request('/common-monitor/webBusinessConfig/edit', {
    method: 'POST',
    data: params,
  });
}

// 头部告警
export async function getDeptHeaderAlertData(params) {
  return request('/common-monitor/common/alert/listAlerts', {
    method: 'POST',
    data: params,
  });
}

// 安全告警列表
export async function getSecurityWarningMessagePageList(params) {
  return request('/message/securitywarningmessage/pageList', {
    method: 'POST',
    data: params,
  });
}

// 告警类型
export async function getAlertType(params) {
  return request('/common-monitor/common/alert/system/alert/type', {
    method: 'POST',
    data: params,
  });
}
// securityAlertPopup告警类型
export async function getSecurityWarningMessageType(params) {
  return request('/message/securitywarningmessage/typeOrLevelList', {
    method: 'POST',
    data: params,
  });
}
// 安全告警导出
export async function getSecurityWarningMessageExport(params) {
  return request('/message/securitywarningmessage/export', {
    method: 'POST',
    data: params,
    responseType: 'blob',
    getResponse: true,
  });
}

// 设备告警导出
export async function getAlertExport(params) {
  return request('/common-monitor/common/alert/export', {
    method: 'POST',
    data: params,
    responseType: 'blob',
    getResponse: true,
  });
}

// 告警批量编辑
export async function getAlertEdit(params) {
  return request('/common-monitor/common/alert/batch/edit', {
    method: 'POST',
    data: params,
  });
}

// 一键消除
export async function oneClickEliminate(params) {
  return request('/message/securitywarningmessage/oneClickEliminate', {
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

// 工作跟踪详情
export async function getWorkTrackingDetail(faultId) {
  return request(`/common-monitor/common/alert/getWorkTrackingDetail/${faultId}`, {
    method: 'GET',
  });
}

// 页面视图
export async function getStationInformation(params) {
  return request('/common-monitor/deptView/getDeptView', {
    method: 'POST',
    data: params,
  });
}

// 功率曲线
export async function listLoadCures(params) {
  return request('/common-monitor/common/listLoadCurves', {
    method: 'POST',
    data: params,
  });
}

// 通用接口
export async function listBusinessValues(params) {
  return request('/common-monitor/common/listCommonBusinessDatas', {
    method: 'POST',
    data: params,
  });
}

// 场站信息
export async function getMatrixData(params) {
  const { lastTime, createTime, ...rest } = params;
  let res = await request(`/common-monitor/common/listAssetBusinessDatas`, {
    method: 'POST',
    data: { ...rest },
  });
  return {
    ...res,
    lastTime,
  };
}

// 设备状态
export async function getDeviceStatusInfo(params) {
  return request(`/common-monitor/common/deviceStatus/deviceStatusInfo`, {
    method: 'POST',
    data: params,
  });
}

// 光伏运行指标二级页
export async function getPVOperationIndex(params) {
  return request(`/center-monitor/centralizedMonitoring/secondaryPage/operationIndex`, {
    method: 'POST',
    data: params,
  });
}
// 光伏工作进度
export async function getPVWorkProgress(params) {
  return request(`/center-monitor/centralizedMonitoring/centralizedMonitoring/workProgress`, {
    method: 'POST',
    data: params,
  });
}
// 光伏组串
export async function getPVString(params) {
  const { lastTime, createTime, ...rest } = params;
  let res = await request(`/center-monitor/centralizedMonitoring/deviceList/assetInfo`, {
    method: 'POST',
    data: { ...rest },
  });
  return {
    ...res,
    lastTime,
  };
}
// 光伏二级页设备数据
export async function getPVDeviceList(params) {
  return request(`/center-monitor/asset/childAsset/deviceList`, {
    method: 'POST',
    data: params,
  });
}

// 获取设备图片
export async function getFanImgAndAssetPart(assetNum) {
  return request(`/station-monitor/partsAsset/getFanImgAndAssetPart/${assetNum}`, {
    method: 'GET',
  });
}

// 控制台数据
export async function getDeptMenuTreeData(deptNum) {
  return request(`/station-monitor/deptMenu/getDeptMenuTreeData/${deptNum}`, {
    method: 'GET',
  });
}

//获取布局信息json
export async function getDrawJson(params) {
  return request('/common-monitor/drawInfo/linePageStyle', {
    method: 'POST',
    data: params,
  });
}
//获取布局数据
export async function getDrawData(params) {
  return request('/common-monitor/drawInfo/initializationData', {
    method: 'POST',
    data: params,
  });
}
export async function getInitDrawInfo(params) {
  return new Promise(async (resolve) => {
    let [res, res1] = await Promise.all([getDrawJson(params), getDrawData(params)]);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res.statusCode, message: res.message || '发生未知错误' });
    }
    if (res1?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res1.statusCode, message: res1.message || '发生未知错误' });
    }
    return resolve({
      statusCode: HttpCode.SUCCESS,
      draw: res.data || '{}',
      data: res1.data || [],
    });
  });
}
