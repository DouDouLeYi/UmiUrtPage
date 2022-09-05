import request, { cacheRequest } from '#/utils/request';
import { HttpCode } from '#/utils/contacts';
/**
 * 点位信息列表
 * @param params
 * @returns {Promise<void>}
 */

export async function queryDeptDataPower() {
  let res = await cacheRequest(`/power/deptConfig/list`, {
    ttl: 900000,
  });
  if (res?.statusCode === HttpCode.SUCCESS) {
    return { ...res, dataList: res.list.filter((m) => m.zgLabel === '场站') };
  }
  return res;
}

export async function listTagType(params) {
  return new Promise(async (resolve) => {
    const res = await request('/common-monitor/tagType/listTagType', {
      method: 'POST',
      params,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      res.data = res.data.map((v) => {
        return {
          ...v,
          label: v.tagDesc,
          value: v.tag,
        };
      });
    }
    resolve(res);
  });
}

export function iconfontConfig(obj) {
  return obj.arr.map((m) => {
    return {
      name: m.name,
      icon: `${obj.icon}${m.font_class || m.name}`,
      type: 'tianrun',
      data: {
        rect: {
          width: 50,
          height: 50,
        },
        name: m.name,
        icon: String.fromCharCode(+`0x${m.unicode}`),
        iconFamily: obj.iconFamily,
        iconColor: '#808080',
        strokeStyle: '#fff',
      },
    };
  });
}

/**
 * 连线图分页搜索
 * @param params
 * @returns {Promise<void>}
 */

export async function listDept(params) {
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

export async function showLineStyle(params) {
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

export async function addOrUpdateDrawInfo(params) {
  return request('/common-monitor/drawInfo/addOrUpdateDrawInfo', {
    method: 'POST',
    data: params,
  });
}

/**
 * 根据场站编号获取所有设备信息
 * @param params
 * @returns {Promise<void>}
 */

export async function getDeviceInfoByStationDeptNums(data) {
  return new Promise(async (resolve) => {
    const res = await request('/ledger/asset/getDeviceInfoByStationDeptNums', {
      method: 'POST',
      data,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      res.data = Object.values(res.data).reduce((acc, cur) => {
        return acc.concat(
          ...cur.map((v) => {
            return {
              ...v,
              label: v.assetname,
              value: v.assetnum,
            };
          }),
        );
      }, []);
    }
    resolve(res);
  });
}

/**
 * 菜单图标库查询
 * @returns
 */
export async function getMenuIconList() {
  return request('/power/custom/application/getMenuIconList', {
    method: 'GET',
  });
}

/**
 * 配置select框请求数据事接口
 * @returns
 */
export async function getSelectOptionsApi(url, method, params) {
  return request(url, {
    method: method,
    data: params,
    ttl: 60000, // 1分钟缓存
  });
}

// /bff-eam
/**
 * 新增或修改文件夹
 * @returns
 */
export async function addOrUpdate(params) {
  return request(`/bff-eam/combination/addOrUpdate`, {
    method: 'POST',
    data: params,
  });
}
/**
 * 根据id删除文件夹
 * @returns
 */
export async function delFolderByIds(params) {
  return request(`/bff-eam/combination/delFolderByIds`, {
    method: 'POST',
    data: params,
  });
}
/**
 * 文件夹列表
 * @returns
 */
export async function getFolderList(params) {
  return request(`/bff-eam/combination/folderList`, {
    method: 'POST',
    data: params,
  });
}
/**
 * 组件提交
 * @returns
 */
export async function memberAddOrUpdate(data) {
  return request(`/bff-eam/combination/memberAddOrUpdate`, {
    method: 'POST',
    data,
  });
}
/**
 * 根据id删除组件
 * @returns
 */
export async function delMemberByIds(data) {
  return request(`/bff-eam/combination/delMemberByIds`, {
    method: 'POST',
    data,
  });
}
/**
 * 获取所有组件类型
 * @returns
 */
export async function memberList(data) {
  return new Promise(async (resolve) => {
    const res = await request(`/bff-eam/combination/memberList`, {
      method: 'POST',
      data,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      res.dataList =
        res?.dataList?.map((v) => {
          try {
            return {
              ...v,
              deviceName: (JSON.parse(v?.pens ?? '[{}]')?.[0] ?? {})?.data?.deviceName ?? '',
            };
          } catch (error) {
            return {
              ...v,
              deviceName: '',
            };
          }
        }) ?? [];
    }
    resolve(res);
  });
}
/**
 * 设备分类接口
 * @returns
 */
export async function listCategories(data) {
  return cacheRequest(`/eam-ledger/asset/listCategories`, {
    method: 'POST',
    data,
    ttl: 1200000,
  });
}

export async function iconDianWang() {
  return new Promise(async (resolve) => {
    let res = await cacheRequest(
      '/bff-eam/combination/icon',
      {
        method: 'GET',
        ttl: 86400000,
      },
      {
        diffVersion: 1,
      },
    );
    return resolve(res?.data ?? {});
  });
}

/**
 * 设备分类 ---  属性、属性值接口
 * @returns
 */
// {"deptNum":"","tableId":27,"formId":87,"selectType":"readonly","class_num":"G0001","total":0,"size":5,"currentPage":1,"filterParam":{"class_num":"G0001"},"extendParam":{}}
export async function initlistAsset(data) {
  return new Promise(async (resolve) => {
    let res = await cacheRequest('/eam-ledger/init/initlistAsset', {
      method: 'POST',
      ttl: 1200000,
      data,
    });
    return resolve(res?.data ?? {});
  });
}
/**
 *  查询设备
 * @returns
 */
export async function getAssetByThirdclass(data) {
  return request(`/bff-eam/mAsset/getAssetByThirdclass`, {
    method: 'POST',
    data,
  });
}

/**
 *  查询设备
 * @returns
 */
export async function listDataInfoLine(data) {
  return request(`/datainfo/t-datainfo-asset-line/listDataInfoLine`, {
    method: 'POST',
    data,
  });
}

/**
 *  获取设备信息（填写完成度）
 * @returns
 */
export async function queryListAssetPercentage(data) {
  return request(`/eam-ledger/asset/queryListAssetPercentage`, {
    method: 'POST',
    data,
  });
}

/**
 *  台账： 新-新增、修改
 * @returns
 */
export async function eamLedgerCu(data) {
  return request(`/eam-ledger/common/cu`, {
    method: 'POST',
    data,
  });
}
/**
 * 台账设备动态数据
 * @param {*} data
 * @returns
 */
export async function classAttribute(data) {
  return request(`/eam-ledger/classAttribute/findClassAtt`, {
    method: 'POST',
    data,
  });
}
/**
 * 父级设备 - 树形
 * @param {*} data
 * @returns
 */
export async function assetStructure(data) {
  return request(`/eam-ledger/asset/assetStructure`, {
    method: 'POST',
    data,
  });
}
/**
 * 父级设备 - 表格
 * @param {*} data
 * @returns
 */
export async function listParentAssets(data) {
  return request(`/eam-ledger/asset/listParentAssets`, {
    method: 'POST',
    data,
  });
}
/**
 * 根据场站批量获取设备(完成度)
 * @returns
 */
export async function queryListAssetPercentageByDeptNum(data) {
  return request(`/eam-ledger/asset/queryListAssetPercentageByDeptNum`, {
    method: 'POST',
    data,
  });
}
/**
 * 一次接线图插入
 * @returns
 */
export async function processData(data) {
  return request(`/eam-ledger/asset/processData`, {
    method: 'POST',
    data,
  });
}
/**
 * 一次接线图删除
 * @returns
 */
export async function processDeleteData(data) {
  return request(`/eam-ledger/asset/deleteData`, {
    method: 'POST',
    data,
  });
}
