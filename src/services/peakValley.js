import request from '#/utils/request';
import moment from 'moment';
import { HttpCode } from '#/utils/contacts';

// TODO 调试
export async function getStationList(params) {
  const list = [
    {
      id: '1',
      value: '场站一',
      children: [
        {
          id: '1',
          value: '一号通讯柜',
        },
        {
          id: '2',
          value: '二号通讯柜',
        },
      ],
    },
    { id: '2', value: '场站二' },
    { id: '3', value: '场站三' },
    { id: '4', value: '场站四' },
    { id: '5', value: '场站五' },
  ];
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        statusCode: HttpCode.SUCCESS,
        message: '请求正常',
        list: list,
      });
    }, 200);
  });
}

export async function getTimeTableApi(params) {
  const list = [
    {
      id: '1',
      time_table: '时段表1',
      choose_time: moment(),
    },
    {
      id: '2',
      time_table: '时段表2',
      choose_time: moment(),
    },
  ];
  const timeTable = [
    {
      id: '1',
      name: '时段表1',
      list: [
        {
          id: '1',
          rate: '尖',
          time: '',
          electrovalence: 0.5,
        },
        {
          id: '2',
          rate: '峰',
          time: '',
          electrovalence: 0.6,
        },
      ],
    },
    {
      id: '2',
      name: '时段表2',
      list: [
        {
          id: '3',
          rate: '谷',
          time: '',
          electrovalence: 0.6,
        },
        {
          id: '4',
          rate: '平',
          time: '',
          electrovalence: 0.6,
        },
      ],
    },
  ];
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        statusCode: HttpCode.SUCCESS,
        message: '请求正常',
        list: list,
        timeTable: timeTable,
      });
    }, 200);
  });
}
