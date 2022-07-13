import request from '#/utils/request';

export async function pVStatisticsQuery(params) {
  // return request('/new-control/actualTimeData/getDeptActualTimeData', {
  //     method: 'POST',
  //     data: params,
  // });
  return new Promise((resolve) => {
    setTimeout(() => {
      const dig = (path = '0', level = 1) => {
        const list = [];
        for (let i = 0; i < 20; i += 1) {
          const key = `${path}-${i}`;
          const treeNode = {
            title: key,
            key,
            selectable: false,
          };

          // if (level > 0) {
          //   treeNode.children = dig(key, level - 1);
          // }

          list.push(treeNode);
        }
        return list;
      };

      const treeData = dig();
      resolve({
        message: '请求正常',
        dataList: treeData,
        statusCode: '1000',
      });
    }, 2000);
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

export async function getTreeData(params) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const dig = (path = '0', level = 1, len = 10) => {
        const list = [];
        for (let i = 0; i < len; i += 1) {
          const key = `${path}-${i}`;
          const treeNode = {
            title: key,
            key,
          };
          if (level > 0) {
            treeNode.children = dig(key, level - 1, 1);
          }
          list.push(treeNode);
        }
        return list;
      };

      const treeData = dig();
      resolve({
        message: '请求正常',
        dataList: treeData,
        statusCode: '1000',
      });
    }, 800);
  });
}

// 设备分类
export async function getDevices() {
  // return request(`/dictionary/dictionaryValue/getListByCode/history_code`, {
  //   method: 'GET',
  // });
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        message: '请求正常',
        dataList: [
          {
            title: '风机',
            code: 'fan',
          },
          {
            title: '逆变器',
            code: 'nibianqi',
          },
          {
            title: '汇流箱',
            code: 'huiliuxiang',
          },
          {
            title: '汇流箱认可理解他考入了今天看了人家连空调接口人推荐了困扰今天利润表',
            code: 'sdsfsgf',
          },
        ],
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
