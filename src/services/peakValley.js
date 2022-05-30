import request from '#/utils/request';
import { message } from 'antd';
import moment from 'moment';
import { HttpCode } from '#/utils/contacts';

// TODO 调试
export async function getStationList(params) {
  const { commonDeptConfigBody = [], statusCode } = await request(
    `/power/dataPower/deptCommon/PeakValley`,
    {
      method: 'GET',
    },
  );
  const stationList = [];
  if (statusCode === HttpCode.SUCCESS) {
    commonDeptConfigBody.forEach((item) => {
      stationList.push(item.deptNum && item.deptNum);
    });
  } else {
    message.error('请求出错');
  }
  return request(`/energystorage/peakValleyTime/listDeptAndAssets`, {
    method: 'POST',
    data: { deptNumList: stationList },
  });
}

export async function getTimeTableApi(params) {
  return request(`/energystorage/peakValleyTime/listAssetZoneTimes/${params}`, {
    method: 'GET',
  });
}
//下发
export async function peakValleyTimeControlApi(params) {
  return request(`/energystorage/remoteControl/peakValleyTimeControl`, {
    method: 'POST',
    data: params,
  });
}

//获取操作记录
export async function getRecordHistoryApi(params) {
  return request(`/energystorage/issueRecord/listIssueRecords/${params}`, {
    method: 'POST',
  });
}
//获取某次操作记录的下发数据
export async function getOneRecordHistoryApi(params) {
  return request(`/energystorage/peakValleyTime/listAssetZoneTimesByRecordId/${params}`, {
    method: 'GET',
  });
}
