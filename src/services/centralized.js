// 风电场场站
import request from '#/utils/request';
import { STATIONTYPE_ENUM } from '@/pages/helper';
import { HttpCode } from '#/utils/contacts';
import { getWeather as trWeather } from './weather';
import { WIDGET_ENUM } from '@/pages/Centralized/components/Widget/helper';

export async function stationInformation(deptId) {
  return request('/new-control/deptView/getDeptView/' + deptId);
}

// 根据场站id和视图id获取控制台信息
export async function getMatrixData(params) {
  return request(`/new-control/init/dept`, {
    method: 'post',
    data: params,
  });
}

// 根据场站id和视图id获取控制台信息
export async function getConsoleConfigTree(params) {
  return request('/new-control/deptConsoleConfig/getConsoleConfigTree', {
    method: 'POST',
    data: params,
  });
}

//获取布局信息json
export async function getDrawJson(deptNum) {
  return request('/draw-info/drawInfo/findJson/' + deptNum, {
    method: 'GET',
  });
}
//获取布局数据
export async function getDrawData(params) {
  return request('/draw-info/drawInfo/find', {
    method: 'POST',
    data: params,
  });
}

export async function getInitDrawInfo({ deptId, deptNum }) {
  return new Promise(async (resolve) => {
    let [res, res1] = await Promise.all([getDrawJson(deptNum), getDrawData({ deptId: deptId })]);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res.statusCode, message: res.message || '发生未知错误' });
    }
    if (res1?.statusCode !== HttpCode.SUCCESS) {
      return resolve({ statusCode: res1.statusCode, message: res1.message || '发生未知错误' });
    }
    return resolve({
      statusCode: HttpCode.SUCCESS,
      draw: res.data,
      data: res1.data,
      list: res1.list,
    });
  });
}

//控制台点击事件接口
export async function getConsData(params) {
  return request('/new-control/secondary/console', {
    method: 'POST',
    data: params,
  });
}

//二级弹窗资产信息
export async function getProperMes(params) {
  return request('/new-control/secondary/partsAssetInfo', {
    method: 'POST',
    data: params,
  });
}

//工作票处理跟踪
export async function getWorkTrackingDetail(faultId, stationType) {
  if (stationType === STATIONTYPE_ENUM.CENTRALIZED) {
    //风电场的
    return request(`/new-control/actualTimeData/getWorkTrackingDetail/${faultId}`, {
      method: 'GET',
    });
  } else {
    //光伏的
    return request(`/pv-control/alert/getWorkTrackingDetail/${faultId}`, {
      method: 'GET',
    });
  }
}

//二级弹窗部件工作跟踪
export async function getPartsWork(params) {
  return request('/new-control/secondary/asset/parts', {
    method: 'POST',
    data: params,
  });
}
//二级弹窗工作跟踪
export async function getorkFollow(params) {
  return request('/new-control/secondary/asset', {
    method: 'POST',
    data: params,
  });
}
//二级弹框风机实时数据
export async function getFanRealTime(params) {
  return request('/new-control/actualTimeData/getFanSecondPageDetail', {
    method: 'POST',
    data: params,
  });
}
//升压站弹窗 || 风机弹窗左侧的部件
export async function getFindParts(params) {
  return request('/new-control/secondary/findParts', {
    method: 'POST',
    data: params,
  });
}
//获取部件的实时数据
export async function getPartsRealTime(params) {
  return request('/new-control/actualTimeData/getFanSecondPagePartsDetail', {
    method: 'POST',
    data: params,
  });
}

// 获取出厂站实时数据
export async function getStationData(params) {
  return request('/new-control/actualTimeData/getDeptActualTimeData', {
    method: 'POST',
    data: params,
  });
}
//获取单个风机数据
export async function getDeptData(params) {
  return request('/new-control/init/asset', {
    method: 'POST',
    data: params,
  });
}
// 获取header头部气象信息
export async function getWeather(params) {
  return trWeather(params);
}

// 获取header头部气象预警信息
export async function getWarning(params) {
  return trWeather(params);
}

//场站二级弹窗
export async function getStationSecond(type, params) {
  const URL = {
    [WIDGET_ENUM.WIDGET_OPER_MESG]: 'getDeptSecondOperationIndex',
    [WIDGET_ENUM.WIDGET_STAT_MESG]: 'getDeptSecondPageMessage',
  };
  return request(`/new-control/actualTimeData/${URL[type]}`, {
    method: 'POST',
    data: params,
  });
}
//二级升压站实时数据
export async function boosterStationRealTimeData(params) {
  return request('/new-control/secondary/boosterStationRealTimeData', {
    method: 'POST',
    data: params,
  });
}

export async function fetchAllData(params) {
  let _params = {
    deptId: params.deptId || 341,
    deptNum: params.deptNum || '01003080',
  };
  return new Promise(async (resolve) => {
    let data = await Promise.all([getCeShi(_params), getCeShiR(_params)]);
    if (data && data[0]?.statusCode !== HttpCode.SUCCESS) {
      resolve({ message: data[0]?.message || '接口报错了', statusCode: '' });
      return;
    }
    if (data && data[1]?.statusCode !== HttpCode.SUCCESS) {
      resolve({ message: data[1]?.message || '接口报错了', statusCode: '' });
      return;
    }
    let res = {
      statusCode: '1000',
      recordList: data[1]?.data || [],
      dataList: data[0]?.deptOperationIndex || [],
    };
    resolve(res);
  });
}

//测试
export async function getCeShi(params) {
  return request('/new-control/actualTimeData/getDeptSecondOperationIndex', {
    method: 'POST',
    data: params,
  });
}

//测试右侧
export async function getCeShiR(params) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = [
        {
          value: 1,
          label: '事故总信号1',
        },
        {
          value: 2,
          label: '事故总信号2',
        },
        {
          value: 3,
          label: '事故总信号3',
        },
        {
          value: 4,
          label: '事故总信号4',
        },
        {
          value: 5,
          label: '事故总信号5',
        },
        {
          value: 6,
          label: '事故总信号6',
        },
        {
          value: 7,
          label: '事故总信号7',
        },
      ];
      resolve({ statusCode: '1000', data });
    }, 2000);
  });
  return request('/new-control/actualTimeData/getDeptSecondOperationIndex', {
    method: 'POST',
    data: params,
  });
}
