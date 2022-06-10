import request from '#/utils/request';
// TODO 聚合接口
/* export async function getAll() {
  return new Promise( async(resolve, reject) => {
    const res: any = await getConfigInitData();
    if(res.statusCode!=='1000') return reject({
      ...res.data,
    });
    const taskRes = await getTaskList();
  })
}
 */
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
    }, 1000);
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
    }, 1000);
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
    }, 1000);
  });
}
