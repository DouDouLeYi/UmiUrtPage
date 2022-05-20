import request from '#/utils/request';

/* 查询逆变器监测数据弹窗 */
export async function getNBQWindowMessage(data) {
  return request('/center-monitor/asset/childAsset/deviceList', {
    method: 'POST',
    data,
  });
}

/* 查询逆变器和组串资产信息弹窗 */
export async function getAssetsWindowMessage(data) {
  return request('/common-monitor/common/listCommonBusinessDatas', {
    method: 'POST',
    data,
  });
}

/* 天气信息 */
export async function getWeatherInfo(deptNum) {
  return request(`/pvmonitoring/weather/info`, {
    method: 'POST',
    data: {
      deptId: deptNum,
    },
  });
}
/* 查询首页电场天气*/
export async function allmessage(params) {
  return request(`/pvmonitor/weather/homeWeatherInfo/${params}`, {
    method: 'GET',
  });
}
/* 首页曲线 */
export async function getListLoadCurvesg(formData) {
  return request('/common-monitor/common/listLoadCurves', {
    method: 'POST',
    data: formData,
  });
}
/* 查询单个设备基础信息*/
export async function getAssetBaseMessage(data) {
  return request(`/common-monitor/common/listCommonBusinessDatas`, {
    method: 'POST',
    data,
  });
}
/* 查询单个设备告警信息*/
export async function getAssetWorkTracking(data) {
  return request(`/common-monitor/common/jobTracking/getAssetWorkTracking`, {
    method: 'POST',
    data,
  });
}
/* 查询设备 */
export async function nodeDetail(params) {
  return request(`/pvmonitoring/pvData/getPositionAndstatus/${params}`, {
    method: 'GET',
  });
}

/* 上传背景图片 */
export async function uploadBackgroudImage(formData) {
  return request('/config-info/ftp-upload/uploading', {
    method: 'POST',
    data: formData,
  });
}
/* 保存上传（更改）的背景图片 */
export async function saveBackgroudImage(imgInfo) {
  return request('/pvmonitoring/t-wind-local/saveBackgroundImage', {
    method: 'POST',
    data: imgInfo,
  });
}
/* 获取字典值列表通过主CODE*/
export async function getListByCode() {
  return request(`/dictionary/dictionaryValue/getListByCode/pv_asset`, {
    method: 'GET',
  });
}
