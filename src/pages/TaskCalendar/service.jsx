import request from '#/utils/request';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import { getHeaderSearchObj } from '@/pages/TaskCalendar/SearchHeader/helper.tsx';
//  聚合接口
export async function getCalenderData(params) {
  return new Promise(async (resolve) => {
    const res = await getConfigInitData(params.menuCode);
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...res,
      });
    }
    const taskRes = await getTaskData({ ...getHeaderSearchObj(res.data.initData), ...params });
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

    // setTimeout(() => {
    //   return resolve({
    //     statusCode: '1000',
    //     data: {
    //       initData: {
    //         regionList: [
    //           {
    //             id: '001',
    //             name: '负荷侧辽宁区域',
    //           },
    //           {
    //             id: '002',
    //             name: '负荷侧京津冀区域 ',
    //           },
    //           {
    //             id: '003',
    //             name: '负荷侧山东区域 ',
    //           },
    //           {
    //             id: '004',
    //             name: '负荷侧苏浙沪区域 ',
    //           },
    //           {
    //             id: '005',
    //             name: '成都区域',
    //           },
    //           {
    //             id: '006',
    //             name: '测试区域 ',
    //           },
    //           {
    //             id: '007',
    //             name: '测试广东区域 ',
    //           },
    //           {
    //             id: '008',
    //             name: '测试台湾省区域 ',
    //           },
    //         ],
    //         farmList: [
    //           {
    //             farmNum: '001001',
    //             farmNumDesc: '锦州东方国际集装箱分布式光伏',
    //             reigonId: '001',
    //           },
    //           {
    //             farmNum: '001002',
    //             farmNumDesc: '锦州汉拿电机分布式光伏 ',
    //             reigonId: '002',
    //           },
    //           {
    //             farmNum: '001003',
    //             farmNumDesc: '锦州汉拿电机分布式光伏',
    //             reigonId: '003',
    //           },
    //           {
    //             farmNum: '001004',
    //             farmNumDesc: '锦州汉拿电机分布式光伏',
    //             reigonId: '004',
    //           },
    //         ],
    //         userList: [
    //           {
    //             userId: '100',
    //             userName: '张三',
    //             phoneNum: '18280689542',
    //             farmNum: '001001',
    //           },
    //           {
    //             userId: '200',
    //             userName: '李四',
    //             phoneNum: '18289689542',
    //             farmNum: '001002',
    //           },
    //           {
    //             userId: '300',
    //             userName: '张智浩',
    //             phoneNum: '18280679542',
    //             farmNum: '001003',
    //           },
    //           {
    //             userId: '400',
    //             userName: '彭秋林',
    //             phoneNum: '18280689542',
    //             farmNum: '001004',
    //           },
    //         ],
    //         taskTypeList: [
    //           {
    //             taskType: 'FH_QX_TASK',
    //             typeDesc: '缺陷',
    //           },
    //           {
    //             taskType: 'FH_GZ_TASK',
    //             typeDesc: '故障',
    //           },
    //           {
    //             taskType: 'FH_PT_TASK',
    //             typeDesc: '普通',
    //           },
    //           {
    //             taskType: 'FH_XJ_TASK',
    //             typeDesc: '巡检',
    //           },
    //         ],
    //         taskStatusList: [
    //           {
    //             code: '0',
    //             name: '待触发',
    //           },
    //           {
    //             code: '1',
    //             name: '待处理',
    //           },
    //           {
    //             code: '2',
    //             name: '处理中',
    //           },
    //           {
    //             code: '3',
    //             name: '已完成',
    //           },
    //         ],
    //       },
    //     },
    //     result: 'OK',
    //     message: '请求正常',
    //   });
    // }, 1000);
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

export async function delTaskApi(id) {
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        result: 'OK',
        message: '删除成功',
      });
    }, 500);
  });
}

export async function getRegionTaskApi(parmars) {
  const echartsData = [
    {
      id: '1',
      taskType: 'guzhang',
      farmName: '天津鞍钢分布式光伏',
      taskName: '安全检查',
      completePerson: '李四',
      taskTime: 1641982619000,
    },
  ];
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: _.groupBy(echartsData, (o) => o.taskTime),
        message: '请求成功',
      });
    }, 500);
  });
}
export async function getStationTaskApi(parmars) {
  const echartsData = [
    {
      id: '1',
      taskType: 'guzhang',
      regionName: '天津鞍钢分布式光伏',
      taskName: '安全检查',
      completePerson: '李四',
      taskTime: 1641982619000,
    },
  ];
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          city: '北京',
          echartsData: _.groupBy(echartsData, (o) => o.taskTime),
          weather: [
            {
              date: '06/07',
              weatherImg: 'xxxx',
            },
            {
              date: '06/08',
              weatherImg: 'xxxx',
            },
            {
              date: '06/09',
              weatherImg: 'xxxx',
            },
            {
              date: '06/10',
              weatherImg: 'xxxx',
            },
            {
              date: '06/11',
              weatherImg: 'xxxx',
            },
            {
              date: '06/12',
              weatherImg: 'xxxx',
            },
            {
              date: '06/13',
              weatherImg: 'xxxx',
            },
          ],
        },
        message: '请求成功',
      });
    }, 500);
  });
}
export async function getPersonInChargeApi(parmars) {
  const echartsData = [
    {
      id: '1',
      taskType: 'guzhang',
      farmName: '天津鞍钢分布式光伏',
      taskName: '安全检查',
      completePerson: '李四',
      taskTime: 1641982619000,
    },
  ];
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          userInfo: {
            avatar: '头像地址',
            regionName: '负荷侧京津区域',
            position: '区域经理',
            phoneNum: '1360000000',
            lastLoginCity: '北京',
            lastLoginTime: '2022/06/21 08:00',
          },
          echartsData: _.groupBy(echartsData, (o) => o.taskType),
        },
        message: '请求成功',
      });
    }, 500);
  });
}

export async function getTaskDetailApi(parmars) {
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          data: [
            {
              userName: '李鑫',
              time: 1641982619000,
              taskApproval: '待触发',
            },
            {
              userName: '李鑫',
              time: 1641982650000,
              taskApproval: '待处理',
            },
            {
              userName: '李鑫',
              time: 1649319466000,
              taskApproval: '处理中',
            },
          ],
          taskDesc: '建议XXX',
          handlerWay: 'XXXXX',
          partner: '李四',
        },
        message: '请求成功',
      });
    }, 500);
  });
}
