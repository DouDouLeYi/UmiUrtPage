import moment from 'moment';
import _ from 'lodash';
import * as echarts from 'echarts';
export const getOption = (echartData) => {
  const xAxisData: string[] = [];
  for (let i = 30; i > 0; i--) {
    xAxisData.push(
      moment()
        .subtract(i - 1, 'days')
        .format('MM/DD'),
    );
  }
  const emphasisStyle = {
    itemStyle: {
      shadowBlur: 10,
      shadowColor: 'rgba(0,0,0,0.3)',
    },
  };
  const option = {
    legend: {
      data: [
        {
          name: '故障',
          itemStyle: {
            color: '#FD4F43',
          },
        },
        {
          name: '缺陷',
          itemStyle: {
            color: '#FA752B',
          },
        },
        {
          name: '普通',
          itemStyle: {
            color: '#18A0FB',
          },
        },
        {
          name: '巡检',
          itemStyle: {
            color: '#30D485',
          },
        },
      ],
      bottom: 0,
      itemWidth: 15,
      itemHeight: 8,
      formatter: function (name) {
        switch (name) {
          case '故障':
            return `${name} : ${echartData?.data1?.total ?? 0}`;
          case '缺陷':
            return `${name} : ${echartData?.data2?.total ?? 0}`;
          case '普通':
            return `${name} : ${echartData?.data3?.total ?? 0}`;
          case '巡检':
            return `${name} : ${echartData?.data4?.total ?? 0}`;
        }
      },
      textStyle: {
        color: '#D8D8D8',
      },
    },
    grid: {
      left: 0,
      right: 0,
      top: 10,
      bottom: 30,
      containLabel: true,
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#222629',
      borderWidth: 0,
    },
    xAxis: {
      data: xAxisData,
      axisLine: { onZero: true },
      splitArea: { show: false },
    },
    yAxis: {
      max: 50,
      splitLine: {
        show: true,
        lineStyle: {
          color: ['#5A5A5A'],
          width: 1,
          type: 'solid',
        },
      },
    },
    series: [
      {
        name: '故障',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data1?.list ?? [],
      },
      {
        name: '缺陷',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data2?.list ?? [],
      },
      {
        name: '普通',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data3?.list ?? [],
      },
      {
        name: '巡检',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data4?.list ?? [],
      },
    ],
  };
  return option;
};
const echartsData = {
  guzhangTotalNum: 4,
  quexianTotalNum: 3,
  putongTotalNum: 3,
  xunjianTotalNum: 2,
  list: [
    {
      date: '05/24',
      guzhang: [
        {
          id: '1',
          type: 'guzhang',
          stationName: '天津鞍钢分布式光伏',
          task: '安全检查',
          fuzeren: '李四',
        },
        {
          id: '2',
          type: 'guzhang',
          stationName: '天津鞍钢分布式光伏',
          task: '安全检查',
          fuzeren: '李四',
        },
        {
          id: '3',
          type: 'guzhang',
          stationName: '天津鞍钢分布式光伏',
          task: '月度巡检',
          fuzeren: '李四',
        },
        {
          id: '4',
          type: 'guzhang',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
      ],
      quexian: [
        {
          id: '5',
          type: 'quexian',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
        {
          id: '6',
          type: 'quexian',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
        {
          id: '7',
          type: 'quexian',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
      ],
      putong: [
        {
          id: '8',
          type: 'putong',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
        {
          id: '9',
          type: 'putong',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
        {
          id: '10',
          type: 'putong',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
      ],
      xunjian: [
        {
          id: '11',
          type: 'xunjian',
          stationName: '天津中石化分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
        {
          id: '12',
          type: 'xunjian',
          stationName: '天津鞍钢分布式光伏',
          task: '组串1201热斑',
          fuzeren: '李四',
        },
      ],
    },
  ],
};
const types = {
  guzhang: '#FD4F43',
  quexian: '#FA752B',
  putong: '#18A0FB',
  xunjian: '#30D485',
};
export const getdemoOption = () => {
  const data: {
    name: string;
    value: number[];
    itemStyle: object;
    oneTask: any;
  }[] = [];
  const startValue = 0;
  const xAxisData: string[] = [];
  for (let i = 30; i > 0; i--) {
    xAxisData.push(
      moment()
        .subtract(i - 1, 'days')
        .format('MM/DD'),
    );
  }
  // Generate mock data
  xAxisData.forEach(function (date, index) {
    let baseValue = startValue;
    echartsData.list.forEach((item, index) => {
      if (item.date === date) {
        const guzhangNum = item.guzhang.length;
        const quexianNum = item.quexian.length;
        const putongNum = item.putong.length;
        const xunjianNum = item.xunjian.length;
        const sortList = [
          {
            key: 'guzhang',
            num: guzhangNum,
          },
          {
            key: 'quexian',
            num: quexianNum,
          },
          {
            key: 'putong',
            num: putongNum,
          },
          {
            key: 'xunjian',
            num: xunjianNum,
          },
        ];
        _.sortBy(sortList, ['num']).forEach((oneTypeTask) => {
          item[oneTypeTask.key].forEach((oneTask) => {
            data.push({
              name: oneTypeTask.key,
              value: [index, baseValue, baseValue + 1],
              oneTask,
              itemStyle: {
                normal: {
                  color: types[oneTypeTask.key],
                },
              },
            });
            baseValue += 1;
          });
        });
      }
    });
  });
  function renderItem(params, api) {
    const xAxisDataIndex = api.value(0); //获取x轴类目的index
    const start = api.coord([xAxisDataIndex, api.value(1)]);
    const end = api.coord([xAxisDataIndex, api.value(2)]);
    const width = api.size([0, 1])[0] * 0.6;
    const rectShape = echarts.graphic.clipRectByRect(
      {
        x: start[0] - width / 2,
        y: end[1],
        width: width,
        height: start[1] - end[1],
      },
      {
        x: params.coordSys.x,
        y: params.coordSys.y,
        width: params.coordSys.width,
        height: params.coordSys.height,
      },
    );
    return (
      rectShape && {
        type: 'rect',
        transition: ['shape'],
        shape: rectShape,
        style: api.style(),
      }
    );
  }
  return {
    legend: {
      data: [
        {
          name: '故障',
          itemStyle: {
            color: '#FD4F43',
          },
        },
        {
          name: '缺陷',
          itemStyle: {
            color: '#FA752B',
          },
        },
        {
          name: '普通',
          itemStyle: {
            color: '#18A0FB',
          },
        },
        {
          name: '巡检',
          itemStyle: {
            color: '#30D485',
          },
        },
      ],
      bottom: 0,
      itemWidth: 15,
      itemHeight: 8,
      formatter: function (name) {
        switch (name) {
          case '故障':
            return `${name} : ${echartsData?.guzhangTotalNum ?? 0}`;
          case '缺陷':
            return `${name} : ${echartsData?.quexianTotalNum ?? 0}`;
          case '普通':
            return `${name} : ${echartsData?.putongTotalNum ?? 0}`;
          case '巡检':
            return `${name} : ${echartsData?.xunjianTotalNum ?? 0}`;
        }
      },
      textStyle: {
        color: '#D8D8D8',
      },
    },
    grid: {
      left: 0,
      right: 0,
      top: 10,
      bottom: 50,
      containLabel: true,
    },
    xAxis: {
      data: xAxisData,
    },
    yAxis: {
      min: 0,
      scale: true,
      splitLine: {
        show: true,
        lineStyle: {
          color: ['#5A5A5A'],
          width: 1,
          type: 'solid',
        },
      },
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#222629',
      borderWidth: 0,
      // formatter: (parmars: any) => {
      //   return null;
      // },
    },
    series: [
      {
        type: 'custom',
        renderItem: renderItem,
        itemStyle: {
          opacity: 0.8,
        },
        encode: {
          y: [1, 2],
          x: 0,
        },
        data: data,
      },
    ],
  };
};
