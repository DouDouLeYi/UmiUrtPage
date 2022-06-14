import request from '#/utils/request';
//  聚合接口
export async function getAll() {
  return new Promise(async (resolve, reject) => {
    const res: any = await getConfigInitData();
    if (res?.statusCode !== '1000') {
      return reject({
        ...res,
      });
    }
    const taskRes: any = await getTaskList();
    if (taskRes?.statusCode !== '1000') {
      return reject({
        ...res,
      });
    }
    const tasbleRes: any = await getTableData();
    if (tasbleRes?.statusCode !== '1000') {
      return reject({
        ...res,
      });
    }
    resolve({
      statusCode: '1000',
      data: {
        initData: res.data,
        taskList: taskRes.data,
        tableData: tasbleRes.data,
      },
    });
  });
}

export async function getConfigInitData() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          areaList: [],
          stationList: [],
          personList: [],
        },
        result: 'OK',
        message: '请求正常',
      });
    }, 500);
  });
}

export async function getTaskList() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: [
          {
            date: '2020-05-01',
            countObj: {},
          },
        ],
        result: 'OK',
        message: '请求正常',
      });
    }, 500);
  });
}

export async function getTableData() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: [
          {
            date: '2020-05-01',
            area: '负荷侧京津区域 ',
          },
        ],
        result: 'OK',
        message: '请求正常',
      });
    }, 500);
  });
}
export async function getTaskListApi() {
  const list: any[] = [];
  for (let index = 0; index < 1000; index++) {
    list.push({
      id: `${5 + index}`,
      date: '05/01-05/10',
      rateName: '负荷侧京津区域',
      intervalTime: '新希望养猪场分布式光伏',
      electricityPrice: '月度巡检',
      type: '故障',
      status: '到达现场',
      fuzeren: '张三',
      overDate: true,
    });
  }
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: [
          {
            id: '1',
            date: '05/01-05/10',
            rateName: '负荷侧京津区域',
            intervalTime: '新希望养猪场分布式光伏',
            electricityPrice: '月度巡检',
            type: '缺陷',
            status: '任务创建',
            fuzeren: '张三',
            overDate: false,
          },
          {
            id: '2',
            date: '05/01-05/10',
            rateName: '负荷侧京津区域',
            intervalTime: '新希望养猪场分布式光伏',
            electricityPrice: '月度巡检',
            type: '普通',
            status: '接受任务',
            fuzeren: '张三',
            overDate: true,
          },
          {
            id: '3',
            date: '05/01-05/10',
            rateName: '负荷侧京津区域',
            intervalTime: '新希望养猪场分布式光伏',
            electricityPrice: '月度巡检',
            type: '故障',
            status: '到达现场',
            fuzeren: '张三',
            overDate: true,
          },
          {
            id: '4',
            date: '05/01-05/10',
            rateName: '负荷侧京津区域',
            intervalTime: '新希望养猪场分布式光伏',
            electricityPrice: '月度巡检',
            type: '巡检',
            status: '任务完成',
            fuzeren: '张三',
            overDate: false,
          },
          ...list,
        ],
        result: 'OK',
        message: '请求正常',
      });
    }, 500);
  });
}
