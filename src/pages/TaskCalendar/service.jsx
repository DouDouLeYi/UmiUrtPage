import request from '#/utils/request';
import _ from 'lodash';
import { HttpCode } from '#/utils/contacts';
import { getHeaderSearchObj } from '@/pages/TaskCalendar/SearchHeader/helper.tsx';
//  聚合接口
export async function getCalenderData(params) {
  return new Promise(async (resolve) => {
    const res = await getConfigInitData();
    if (res?.statusCode !== HttpCode.SUCCESS) {
      return resolve({
        ...res,
      });
    }
    const taskRes = await getTaskData({ ...getHeaderSearchObj(res?.data?.initData), ...params });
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
      getTaskListApi({ ...params, pageSize: 30, pageNum: 1 }),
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
            regionList: [
              {
                id: '001',
                name: '负荷侧辽宁区域',
              },
              {
                id: '002',
                name: '负荷侧京津冀区域 ',
              },
              {
                id: '003',
                name: '负荷侧山东区域 ',
              },
              {
                id: '004',
                name: '负荷侧苏浙沪区域 ',
              },
              {
                id: '005',
                name: '成都区域',
              },
              {
                id: '006',
                name: '测试区域 ',
              },
              {
                id: '007',
                name: '测试广东区域 ',
              },
              {
                id: '008',
                name: '测试台湾省区域 ',
              },
            ],
            farmList: [
              {
                farmNum: '001001',
                farmNumDesc: '锦州东方国际集装箱分布式光伏',
                reigonId: '001',
              },
              {
                farmNum: '001002',
                farmNumDesc: '锦州汉拿电机分布式光伏 ',
                reigonId: '002',
              },
              {
                farmNum: '001003',
                farmNumDesc: '锦州汉拿电机分布式光伏',
                reigonId: '003',
              },
              {
                farmNum: '001004',
                farmNumDesc: '锦州汉拿电机分布式光伏',
                reigonId: '004',
              },
            ],
            userList: [
              {
                userId: '100',
                userName: '张三',
                phoneNum: '18280689542',
                farmNum: '001001',
              },
              {
                userId: '200',
                userName: '李四',
                phoneNum: '18289689542',
                farmNum: '001002',
              },
              {
                userId: '300',
                userName: '张智浩',
                phoneNum: '18280679542',
                farmNum: '001003',
              },
              {
                userId: '400',
                userName: '彭秋林',
                phoneNum: '18280689542',
                farmNum: '001004',
              },
            ],
            taskTypeList: [
              {
                taskType: 'FH_QX_TASK',
                typeDesc: '缺陷',
              },
              {
                taskType: 'FH_GZ_TASK',
                typeDesc: '故障',
              },
              {
                taskType: 'FH_PT_TASK',
                typeDesc: '普通',
              },
              {
                taskType: 'FH_XJ_TASK',
                typeDesc: '巡检',
              },
            ],
            taskStatusList: [
              {
                code: '0',
                name: '待触发',
              },
              {
                code: '1',
                name: '待处理',
              },
              {
                code: '2',
                name: '处理中',
              },
              {
                code: '3',
                name: '已完成',
              },
            ],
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
  const list = [
    {
      id: '1',
      date: '05/01-05/10',
      rateName: '负荷侧京津区域',
      intervalTime: '四川省成都市锦江区金石路2号新希望养猪场分布式光伏',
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
  ];
  for (let index = 0; index < 60; index++) {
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
        data: {
          list: _.slice(
            list,
            (params.pageNum - 1) * params.pageSize,
            params.pageNum * params.pageSize,
          ),
          pageNum: params.pageNum,
          total: 64,
        },
        result: 'OK',
        message: '请求正常',
      });
    }, 1000);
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
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          guzhang: [
            {
              id: '1',
              type: 'guzhang',
              stationName: '天津鞍钢分布式光伏',
              task: '安全检查',
              fuzeren: '李四',
              date: '06/05',
            },
            {
              id: '2',
              type: 'guzhang',
              stationName: '天津鞍钢分布式光伏',
              task: '安全检查',
              fuzeren: '李四',
              date: '06/05',
            },
            {
              id: '3',
              type: 'guzhang',
              stationName: '天津鞍钢分布式光伏',
              task: '月度巡检',
              fuzeren: '李四',
              date: '06/17',
            },
            {
              id: '4',
              type: 'guzhang',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/18',
            },
          ],
          quexian: [
            {
              id: '5',
              type: 'quexian',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/05',
            },
            {
              id: '6',
              type: 'quexian',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/05',
            },
            {
              id: '7',
              type: 'quexian',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/06',
            },
          ],
          putong: [
            {
              id: '8',
              type: 'putong',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/05',
            },
            {
              id: '9',
              type: 'putong',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/05',
            },
            {
              id: '10',
              type: 'putong',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/17',
            },
          ],
          xunjian: [
            {
              id: '11',
              type: 'xunjian',
              stationName: '天津中石化分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/17',
            },
            {
              id: '12',
              type: 'xunjian',
              stationName: '天津鞍钢分布式光伏',
              task: '组串1201热斑',
              fuzeren: '李四',
              date: '06/17',
            },
          ],
        },
        message: '请求成功',
      });
    }, 500);
  });
}

export async function getPersonInChargeApi(parmars) {
  return new Promise((resolve) => {
    setTimeout(() => {
      return resolve({
        statusCode: '1000',
        data: {
          userInfo: {
            region: '负荷侧京津区域',
            position: '区域经理',
            tel: '1360000000',
            lastLoginCity: '北京',
            lastLoginTime: '2022/06/21 08:00',
          },
          echartsData: {
            guzhang: [
              {
                id: '1',
                type: 'guzhang',
                stationName: '天津鞍钢分布式光伏',
                task: '安全检查',
                fuzeren: '李四',
                date: '06/05',
              },
              {
                id: '2',
                type: 'guzhang',
                stationName: '天津鞍钢分布式光伏',
                task: '安全检查',
                fuzeren: '李四',
                date: '06/05',
              },
              {
                id: '3',
                type: 'guzhang',
                stationName: '天津鞍钢分布式光伏',
                task: '月度巡检',
                fuzeren: '李四',
                date: '06/17',
              },
              {
                id: '4',
                type: 'guzhang',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/18',
              },
            ],
            quexian: [
              {
                id: '5',
                type: 'quexian',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/05',
              },
              {
                id: '6',
                type: 'quexian',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/05',
              },
              {
                id: '7',
                type: 'quexian',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/06',
              },
            ],
            putong: [
              {
                id: '8',
                type: 'putong',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/05',
              },
              {
                id: '9',
                type: 'putong',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/05',
              },
              {
                id: '10',
                type: 'putong',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/17',
              },
            ],
            xunjian: [
              {
                id: '11',
                type: 'xunjian',
                stationName: '天津中石化分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/17',
              },
              {
                id: '12',
                type: 'xunjian',
                stationName: '天津鞍钢分布式光伏',
                task: '组串1201热斑',
                fuzeren: '李四',
                date: '06/17',
              },
            ],
          },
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
          taskFlowTime: {
            creatTime: '06/06 09:00',
            receiveTime: '06/07 12:00',
            arriveSiteTime: '06/07 16:00',
            finishTime: '06/08 11:00',
          },
          taskDes: '建议XXX',
          treatmentMeasure: 'XXXXX',
          partner: '李四',
        },
        message: '请求成功',
      });
    }, 500);
  });
}
