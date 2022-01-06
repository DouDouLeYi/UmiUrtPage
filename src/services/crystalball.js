import request from '#/utils/request';

/* 查询逆变器监测数据弹窗 */
export async function getNBQWindowMessage(assetNum) {
  return request('/pvmonitoring/pvData/getNBQWindowMessage/' + assetNum, {
    method: 'POST',
  });
}

/* 查询逆变器和组串资产信息弹窗 */
export async function getAssetsWindowMessage(assetNum) {
  return request('/pvmonitoring/pvData/getAssetsWindowMessage/' + assetNum, {
    method: 'POST',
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
/* 查询电场汇总信息*/
export async function allmessage(params) {
  return request(`/pvmonitoring/pvData/getPvDeptMessage/${params}`, {
    method: 'GET',
  });
}
/* 查询*/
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
/* 查询单个设备基础信息*/
export async function getAssetBaseMessage(assetNum) {
  return request(`/pvmonitoring/pvData/getAssetBaseMessage/${assetNum}`, {
    method: 'POST',
  });
}
/* 获取字典值列表通过主CODE*/
export async function getListByCode() {
  return request(`/dictionary/dictionaryValue/getListByCode/pv_asset`, {
    method: 'GET',
  });
}
/* 数据权限*/
export async function dataPower() {
  return request(`/power/dataPower/common/PV`, {
    method: 'GET',
  });
}
/* 根据设备标识和场标号查询设备状态数量统计*/
export async function getDeviceStatusCount(deptNum, smaclass) {
  return request(`/pvmonitoring/pvData/getDeviceStatusCount`, {
    method: 'POST',
    data: {
      deptId: deptNum,
      smaclass: smaclass,
    },
  });
}
