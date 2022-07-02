import request from '#/utils/request';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import { getHeaderSearchObj } from '@/pages/TaskCalendar/SearchHeader/helper.tsx';
import { onHandleFilter } from './helper';
//  聚合接口
export async function getCalenderData(params) {
  return new Promise(async (resolve) => {
    const res = await getConfigInitData(params.menuCode);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...res,
      });
    }
    const taskRes = await getTaskData(
      onHandleFilter({ ...params, ...getHeaderSearchObj(res.data.initData) }),
    );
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
      getTaskListApi({ size: 30, currentPage: 1, ...params }),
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
        taskTableList: tableRes.data,
      },
    });
  });
}

export async function getInitPersonData(params) {
  return new Promise(async (resolve) => {
    const res = await request(`/task-calendar/taskCalendar/personInit`, {
      method: 'POST',
      data: params,
    });
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...res,
      });
    }
    return resolve({ ...res });
  });
}

export async function getConfigInitData(menuCode) {
  return new Promise(async (resolve) => {
    const res = await request(`/task-calendar/deptRegion/initDeptRegion/${menuCode}`, {
      method: 'GET',
    });
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...res,
      });
    }
    // 查询人员信息
    const personRes = await getInitPersonData({
      farmId: res?.initData?.farmList.map((item) => item.deptId) || [],
    });
    if (personRes?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...personRes,
      });
    }
    return resolve({
      statusCode: HttpCode.SUCCESS,
      data: {
        initData: { ...res?.initData, userList: personRes.userList },
      },
    });
  });
}

export async function getTaskList(params) {
  return new Promise(async (resolve) => {
    // const res = await request('/task-calendar/taskCalendar/calendar', {
    //   method: 'POST',
    //   data: params,
    // });
    // if (res?.statusCode !== HttpCode.SUCCESS) {
    //   return resolve({
    //     ...res,
    //   });
    // }
    // return resolve({ ...res });

    const list = {
      month: [
        {
          date: '2022-05-30',
          dataList: [
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
          ],
        },
        {
          date: '2022-06-14',
          dataList: [
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
          ],
        },
        {
          date: '2022-06-10',
          dataList: [
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
          ],
        },
        {
          date: '2022-06-23',
          dataList: [
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
          ],
        },
      ],
      year: [
        {
          date: '2022-06',
          dataList: [
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '002' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '1', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '002' },
            { type: 'FH_GZ_TASK', status: '1', area: '001' },
            { type: 'FH_PT_TASK', status: '1', area: '004' },
            { type: 'FH_GZ_TASK', status: '0', area: '003' },
            { type: 'FH_PT_TASK', status: '0', area: '003' },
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

export async function getTaskListApi(params) {
  return new Promise(async (resolve) => {
    const res = await request(`/task-calendar/taskCalendar/list`, {
      method: 'POST',
      data: params,
    });
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...res,
      });
    }
    return resolve({
      statusCode: res.statusCode,
      data: {
        list: res.data || [],
        currentPage: res.current,
        page: res.page,
        total: res.total,
      },
      result: res.result,
      message: res.message,
    });
  });
}

export async function delTaskApi(parmars) {
  return request(`/task-calendar/taskCalendar/delete`, {
    method: 'POST',
    data: parmars,
  });
}

export async function getRegionTaskApi(parmars) {
  return request(`/task-calendar/taskCalendar/regionInfo`, {
    method: 'POST',
    data: parmars,
  });
}
export async function getStationTaskApi(parmars) {
  return request(`/task-calendar/taskCalendar/farmInfo`, {
    method: 'POST',
    data: parmars,
  });
}
export async function getPersonInChargeApi(parmars) {
  return request(`/task-calendar/taskCalendar/userInfo`, {
    method: 'POST',
    data: parmars,
  });
}

export async function getTaskDetailApi(parmars) {
  return request(`/task-calendar/taskCalendar/taskInfo`, {
    method: 'POST',
    data: parmars,
  });
}
