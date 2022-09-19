import request from '#/utils/request';
import { HttpCode } from '#/utils/contacts';

export async function energyStorageRequest(url, params) {
  let res = await request(url, {
    method: 'POST',
    data: params,
  });
  if (params.code === 'device_state' && res?.total) {
    return {
      message: '请求正常',
      result: 'OK',
      statusCode: HttpCode.SUCCESS,
      data: res,
    };
  }
  if (params.code === 'station_information' && res?.statusCode === HttpCode.SUCCESS) {
    let list = [];
    let loadSideNum = 0,
      powerSideNum = 0;
    let loadSide = { capacity: 0, power: 0 };
    let powerSide = { capacity: 0, power: 0 };
    let total = { capacity: 0, power: 0 };
    (res.data ?? []).forEach((m) => {
      if (m?.deptFlag === 'FH_STATION_CODE') {
        loadSideNum += 1;
        loadSide.power += m?.power ?? 0;
        loadSide.capacity += m?.contract_capacity ?? 0;
      }
      if (m?.deptFlag === 'DY_STATION_CODE') {
        powerSideNum += 1;
        powerSide.power += m?.power ?? 0;
        powerSide.capacity += m?.contract_capacity ?? 0;
      }
      list.push({ ...m, type: m?.deptFlag === 'FH_STATION_CODE' });
      total.power += m?.power ?? 0;
      total.capacity += m?.contract_capacity ?? 0;
    });
    return {
      message: '请求正常',
      result: 'OK',
      statusCode: HttpCode.SUCCESS,
      data: {
        loadSideNum,
        powerSideNum,
        loadSide,
        powerSide,
        total,
        stations: list,
      },
    };
  }
  return res;
}
