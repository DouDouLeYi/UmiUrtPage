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
          optionData: {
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

    setTimeout(() => {
      return resolve({
        statusCode: HttpCode.SUCCESS,
        data: {
          takeLast: [
            {
              date: '2020-05-01',
              countObj: {},
            },
          ],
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
