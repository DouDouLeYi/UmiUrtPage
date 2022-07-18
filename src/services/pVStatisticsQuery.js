import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';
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
    const array = (res?.dictionaryValueBodies ?? []).map((m) => {
      return _.omit({ ...m, deviceId: m.value, title: m.description }, [
        'id',
        'dictionaryId',
        'value',
        'description',
      ]);
    });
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
    const array = onHandleData(res?.manageList?.[0]?.children ?? [], dataObj, canObj);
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
      const tempData = { ...m, key: m.id, title: m.name, assetnum: 't' };
      dataObj[tempData.key] = tempData;
      return tempData;
    });
    return resolve(_.omit({ ...res, dataList: array, dataObj }, ['data']));
  });
}

export async function getTableData(params) {
  // return request('/new-control/actualTimeData/getDeptActualTimeData', {
  //     method: 'POST',
  //     data: params,
  // });
  return new Promise((resolve) => {
    setTimeout(() => {
      const dig = (path = '0', level = 1) => {
        const list = [];
        for (let i = 0; i < 120; i += 1) {
          const key1 = `${path}-${i}`;
          const key2 = `${path}-${i}`;
          const key3 = `${path}-${i}`;
          const dataListItem = {
            name: key1,
            age1: key2,
            address1: key3,
            address2: key3,
            address3: key3,
            address4: key3,
            address5: key3,
            address6: key3,
            address7: key3,
            address8: key3,
            key: i,
          };

          list.push(dataListItem);
        }
        return list;
      };

      const dataList = dig();
      resolve({
        dataList: dataList,
        current: params.current || 1,
        message: '请求正常',
        page: 1,
        result: 'OK',
        size: params.pageSize || 12,
        statusCode: '1000',
        total: 120,
      });
    }, 2000);
  });
}

export async function getTemplate(params) {
  // return request('/new-control/actualTimeData/getDeptActualTimeData', {
  //     method: 'POST',
  //     data: params,
  // });
  return new Promise((resolve) => {
    setTimeout(() => {
      const dig = (path = '0', level = 1) => {
        const list = [];
        for (let i = 0; i < 120; i += 1) {
          const key1 = `${path}-${i}`;
          const key2 = `${path}-${i}`;
          const key3 = `${path}-${i}`;
          const dataListItem = {
            name: key1,
            age: key2,
            address: key3,
            key: i,
          };

          list.push(dataListItem);
        }
        return list;
      };

      const dataList = dig();
      resolve({
        message: '请求正常',
        dataList: dataList,
        statusCode: '1000',
      });
    }, 2000);
  });
}

export async function saveTemplate(params) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        message: '保存成功',
        result: 'OK',
        statusCode: '1000',
      });
    }, 3000);
  });
}

export async function deleteTemplate(params) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        message: '删除成功',
        result: 'OK',
        statusCode: '1000',
      });
    }, 3000);
  });
}

export async function useTemplate(params) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        message: '使用成功',
        result: 'OK',
        statusCode: '1000',
      });
    }, 3000);
  });
}
