import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';
import { getDvaApp } from 'umi';
import _ from 'lodash';

// 设备类型
export async function getDeviceClassify() {
  return new Promise(async (resolve) => {
    let res = await request(`/dictionary/dictionaryValue/getListByCode/history_code`, {
      method: 'GET',
    });
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    const isChuNen =
      getDvaApp()?._store?.getState()?.global?.configure?.appMenuName === '储能智控平台';
    let array = (res?.dictionaryValueBodies ?? []).map((m) => {
      return _.omit({ ...m, deviceId: m.value, title: m.description }, [
        'id',
        'dictionaryId',
        'value',
        'description',
      ]);
    });
    if (isChuNen) {
      let arr = [];
      let last = [];
      array.forEach((m) => {
        if (m.deviceId === 'E0231') {
          last.push(m);
        } else if (
          !['G0001', 'E02I1', 'E02I2', 'SYZ01', 'E02L1', 'E0691', 'E02J1'].includes(m.deviceId)
        ) {
          arr.push(m);
        }
      });
      array = arr.concat(last);
    }
    return resolve(_.omit({ ...res, dataList: array }, ['dictionaryValueBodies']));
  });
}

// 设备类型下的树形信息
export async function getDeviceData(key) {
  return new Promise(async (resolve) => {
    let res = await request(`/config-info/historyData/getDept/${key}`, {
      method: 'GET',
    });
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    let dataObj = {};
    let canObj = {};
    let tArr = res?.manageList ?? [];
    if (tArr?.[0]?.label === '总部') {
      tArr = res?.manageList?.[0]?.children;
    }
    const array = onHandleData(tArr, dataObj, canObj);
    return resolve(_.omit({ ...res, dataList: array, dataObj, canObj }, ['manageList']));
  });
}

export const onHandleData = (list, dataObj = {}, canObj = {}) => {
  return list.map((m) => {
    let obj = {};
    let nodes = [];
    if (m.deptId) {
      obj.key = String(m.deptId);
    }
    if (m.fullName) {
      obj.title = m.fullName;
    }
    if (m.assetnum) {
      obj.key = m.assetnum;
    }
    if (m.assetname) {
      obj.title = m.assetname;
    }
    if (m.assetnum) {
      canObj[m.assetnum] = true;
    }
    if (!m?.children?.length && m.deptNum) {
      canObj[m.deptNum] = true;
    }
    nodes.push(obj.key);
    let arr = onHandleData1(m?.children ?? m?.assetlist ?? [], dataObj, obj.key, nodes, canObj);
    let nextIds = [];
    let tArray = arr.map((p) => {
      nextIds.push(p.cId);
      return p.child;
    });
    obj = _.omit(
      {
        ...m,
        children: arr,
        ...obj,
        cId: obj.key,
        links: nodes,
        child: _.uniq(_.flattenDeep(nextIds.concat(tArray))),
      },
      ['assetlist'],
    );
    dataObj[obj.key] = { ...obj };
    return obj;
  });
};
const onHandleData1 = (list, dataObj, pId, node, canObj, child = []) => {
  return list.map((m) => {
    let obj = {};
    let q = [];
    let nodes = [...node];
    if (m.deptId) {
      obj.key = String(m.deptId);
    }
    if (m.fullName) {
      obj.title = m.fullName;
    }
    if (m.assetnum) {
      obj.key = m.assetnum;
    }
    if (m.assetname) {
      obj.title = m.assetname;
    }
    if (m.area) {
      obj.title = m.area;
    }
    if (m.deptName) {
      obj.title = m.deptName;
    }
    if (m.assetnum) {
      canObj[m.assetnum] = true;
    }
    if (pId) {
      obj.pId = pId;
    }
    if (!m?.children?.length && m.deptNum) {
      canObj[m.deptNum] = true;
    }
    child.push(obj.key);
    nodes.push(obj.key);
    let arr = onHandleData1(m?.children ?? m?.assetlist ?? [], dataObj, obj.key, nodes, canObj, q);
    q = q.concat(_.flattenDeep(arr.map((p) => p.child)));
    obj = _.omit({ ...m, children: arr, ...obj, cId: obj.key, links: nodes, child: q }, [
      'assetlist',
    ]);
    dataObj[obj.key] = { ...obj };
    return obj;
  });
};

// 设备类型下的树形信息
export async function getTreeData(key) {
  return request(`/config-info/historyData/getDept/${key}`, {
    method: 'GET',
  });
}
// 根据场站编码和模型获取配置信息
export async function getPointData(params) {
  return new Promise(async (resolve) => {
    let res = await request(`/common-monitor/webBusinessConfig/getConfigInfo`, {
      method: 'POST',
      data: params,
    });
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve(res);
    }
    let dataObj = {};
    const array = (res?.data ?? []).map((m) => {
      const tempData = {
        ...m,
        key: m.id,
        title: m.name,
        assetnum: 't',
      };
      dataObj[tempData.key] = tempData;
      return tempData;
    });
    return resolve(_.omit({ ...res, dataList: array, dataObj }, ['data']));
  });
}
// 保存模板
export async function saveTemplate(params) {
  return request(`/config-info/historyDataModel/saveModel`, {
    method: 'POST',
    data: params,
  });
}

// 模板信息列表查询
export async function getTemplate(params) {
  return request('/config-info/historyDataModel/getModelList', {
    method: 'GET',
  });
}

// 模板删除
export async function deleteTemplate(id) {
  return request(`/config-info/historyDataModel/deleteModel/${id}`, {
    method: 'GET',
  });
}

// 获取数据
export async function getTableData(params) {
  return request('/data-common/iotData-common/getHistoryDataPush', {
    method: 'POST',
    data: params,
  });
}
