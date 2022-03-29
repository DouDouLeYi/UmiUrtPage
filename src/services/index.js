import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';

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

//导出
export async function deriveTable(params) {
  return request('/decomposition/longTermDecomposition/exportScheme/' + params, {
    responseType: 'blob',
    getResponse: true,
  });
}

//两分钟调用
export async function intervalUpdata() {
  return request('/energystorage/dept/getDeptView', {
    method: 'GET',
  });
}
