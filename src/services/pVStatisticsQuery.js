import request from '#/utils/request';

// 设备类型
export async function getDevices() {
  return request(`/dictionary/dictionaryValue/getListByCode/history_code`, {
    method: 'GET',
  });
}

// 设备类型下的树形信息
export async function getTreeData(key) {
  return request(`/config-info/historyData/getDept/${key}`, {
    method: 'GET',
  });
}
// 根据场站编码和模型获取配置信息
export async function getConfigInfo(params) {
  return request(`/common-monitor/webBusinessConfig/getConfigInfo`, {
    method: 'POST',
    data: params,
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
