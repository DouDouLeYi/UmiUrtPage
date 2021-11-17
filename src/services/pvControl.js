// 光伏场站
import request from '#/utils/request';

// 请求场站视图
export async function stationInformation(deptNum) {
  return {
    data: [
      {
        deptName: '光伏',
        deptNum: '01003080',
        deptViewType: 'photovoltaic',
        id: 1,
      },
    ],
    message: '请求成功',
    result: 'OK',
    statusCode: '1000',
  };
  return request('/pv-control/dept/getDeptView/' + deptNum);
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

//获取工作进度列表
export async function workProgressRequest(params) {
  const res = await request('/new-control/actualTimeData/getDeptActualTimeData', {
    method: 'POST',
    data: params,
  });

  if (res.statusCode === '1000') {
    return {
      statusCode: '1000',
      message: '请求成功',
      result: 'OK',
      data: [
        {
          xh: 0,
          czmc: '金风二期园区',
          sbmc: '1#ff',
          gzlx: '计划',
          lx: '定检',
          gzlr: '处理',
          zt: 0,
          cjsj: new Date() * 1,
          tjsj: new Date() * 1,
          hfsj: new Date() * 1,
        },
        {
          xh: 1,
          czmc: '金风二期园区',
          sbmc: '1#ff',
          gzlx: '计划',
          lx: '定检',
          gzlr: '处理',
          zt: 1,
          cjsj: new Date() * 1,
          tjsj: new Date() * 1,
          hfsj: new Date() * 1,
        },
        {
          xh: 2,
          czmc: '金风二期园区',
          sbmc: '1#ff',
          gzlx: '计划',
          lx: '定检',
          gzlr: '处理',
          zt: 2,
          cjsj: new Date() * 1,
          tjsj: new Date() * 1,
          hfsj: new Date() * 1,
        },
        {
          xh: 3,
          czmc: '金风二期园区',
          sbmc: '1#ff',
          gzlx: '计划',
          lx: '定检',
          gzlr: '处理',
          zt: 0,
          cjsj: new Date() * 1,
          tjsj: new Date() * 1,
          hfsj: new Date() * 1,
        },
      ],
    };
  } else {
    return {
      statusCode: '1008',
      message: '参数错误',
      result: 'OK',
      data: [],
    };
  }
}

//获取场站右侧边栏
export async function getStationSide(params) {
  return request('/pv-control/dept/info', {
    method: 'POST',
    data: params,
  });
}

//获取单个设备右侧边栏
export async function getEquipmentSide(params) {
  return request('/pv-control/asset/info', {
    method: 'POST',
    data: params,
  });
}

// 获取场站总值
export async function getDeptNum(params) {
  return request('/pv-control/dept/total/num/val', {
    method: 'POST',
    data: params,
  });
}

// 二级页面运行指标页面
export async function getOperationIndex(params) {
  return request('/pv-control/dept/list/dept/secondaryPage/operationIndex', {
    method: 'POST',
    data: params,
  });
}
