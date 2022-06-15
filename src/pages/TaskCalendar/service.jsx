import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';
//  聚合接口
export async function getCalenderData(params) {
  return new Promise(async (resolve) => {
    const res = await getConfigInitData();
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...res,
      });
    }
    const taskRes = await getTaskData(params);
    if (taskRes?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...taskRes,
      });
    }
    resolve({
      statusCode: HttpCode.SUCCESS,
      data: {
        ...res.data,
        ...taskRes.data,
      },
    });
  });
}

export async function getTaskData(params) {
  return new Promise(async (resolve) => {
    const [taskRes = {}, tableRes = {}] = await Promise.all([
      getTaskList(params),
      getTableData(params),
    ]);
    if (taskRes?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...taskRes,
      });
    }
    if (tableRes?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...tableRes,
      });
    }
    resolve({
      statusCode: HttpCode.SUCCESS,
      data: {
        ...taskRes.data,
        ...tableRes.data,
      },
    });
  });
}

export async function getConfigInitData() {
  return new Promise(async (resolve) => {
    // const res = await request('/energystorage/remoteControl/list/asset', {
    //   method: 'POST',
    //   data: params,
    // });
    // if (res?.statusCode !== HttpCode.SUCCESS) {
    //   return resolve({
    //     ...res,
    //   });
    // }
    // return  resolve({...res})

    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          initData: {
            areaList: [],
            stationList: [],
            personList: [],
          },
        },
        result: 'OK',
        message: '请求正常',
      });
    }, 1000);
  });
}

export async function getTaskList(params) {
  return new Promise((resolve) => {
    // const res = await request('/energystorage/remoteControl/list/asset', {
    //   method: 'POST',
    //   data: params,
    // });
    // if (res?.statusCode !== HttpCode.SUCCESS) {
    //   return resolve({
    //     ...res,
    //   });
    // }
    // return  resolve({...res})

    const list = {
      month: [
        {
          date: '2022-06-14',
          dataList: [
            { type: 'fault', status: '1', area: '01' },
            { type: 'inspection', status: '1', area: '02' },
            { type: 'fault', status: '0', area: '03' },
            { type: 'inspection', status: '0', area: '04' },
            { type: 'fault', status: '1', area: '05' },
            { type: 'inspection', status: '0', area: '06' },
            { type: 'fault', status: '0', area: '07' },
            { type: 'inspection', status: '0', area: '08' },
            { type: 'fault', status: '1', area: '09' },
            { type: 'inspection', status: '1', area: '10' },
            { type: 'fault', status: '0', area: '05' },
            { type: 'inspection', status: '0', area: '05' },
            { type: 'fault', status: '1' },
            { type: 'inspection', status: '0' },
            { type: 'fault', status: '0' },
            { type: 'inspection', status: '0' },
            { type: 'fault', status: '1' },
            { type: 'inspection', status: '1' },
            { type: 'fault', status: '0' },
            { type: 'inspection', status: '0' },
            { type: 'fault', status: '1' },
            { type: 'inspection', status: '0' },
            { type: 'fault', status: '0' },
            { type: 'inspection', status: '0' },
          ],
        },
        {
          date: '2022-06-23',
          dataList: [
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
          ],
        },
      ],
      year: [
        {
          date: '2022-06',
          dataList: [
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'fault' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
            { type: 'ordinary' },
            { type: 'inspection' },
            { type: 'inspection' },
          ],
        },
      ],
    };

    setTimeout(() => {
      return resolve({
        statusCode: HttpCode.SUCCESS,
        data: {
          taskList: list[params.dateType],
        },
        result: 'OK',
        message: '请求正常',
      });
    }, 1000);
  });
}

export async function getTableData(params) {
  return new Promise((resolve, reject) => {
    // const res = await request('/energystorage/remoteControl/list/asset', {
    //   method: 'POST',
    //   data: params,
    // });
    // if (res?.statusCode !== HttpCode.SUCCESS) {
    //   return resolve({
    //     ...res,
    //   });
    // }
    // return  resolve({...res})

    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          taskTableList: [
            {
              date: '2020-05-01',
              area: '负荷侧京津区域 ',
            },
          ],
        },
        result: 'OK',
        message: '请求正常',
      });
    }, 1000);
  });
}
export async function getTaskListApi(params) {
  const list = [];
  if (params === 1) {
    for (let index = 0; index < 20; index++) {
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
  }
  if (params === 2) {
    for (let index = 0; index < 20; index++) {
      list.push({
        id: `${26 + index}`,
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
  }
  if (params === 3) {
    for (let index = 0; index < 20; index++) {
      list.push({
        id: `${46 + index}`,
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
  }
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          list: [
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
          pageNum: params,
          total: 66,
        },
        result: 'OK',
        message: '请求正常',
      });
    }, 1000);
  });
}
