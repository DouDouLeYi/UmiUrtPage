import moment from 'moment';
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
    color: ['#FD4F43', '#FA752B', '#18A0FB', '#30D485'],
    legend: {
      data: ['故障', '缺陷', '普通', '巡检'],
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
      // formatter: (parmars: any) => {
      //   return null;
      // },
    },
    xAxis: {
      data: xAxisData,
      axisLine: { onZero: true },
      splitArea: { show: false },
    },
    yAxis: {
      // min: 0,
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
const echartsData = [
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
];
export const getdemoOption = () => {
  const data: {
    name: string;
    value: number[];
    itemStyle: object;
  }[] = [];
  const dataCount = 10;
  const startValue = 0;
  const xAxisData: string[] = [];
  for (let i = 30; i > 0; i--) {
    xAxisData.push(
      moment()
        .subtract(i - 1, 'days')
        .format('MM/DD'),
    );
  }
  const types = [
    { name: 'guzhang', color: '#FD4F43' },
    { name: 'quexian', color: '#FA752B' },
    { name: 'putong', color: '#18A0FB' },
    { name: 'xunjian', color: '#30D485' },
  ];
  // Generate mock data
  xAxisData.forEach(function (category, index) {
    let baseValue = startValue;
    for (let i = 0; i < 3; i++) {
      const typeItem = types[Math.round(Math.random() * (types.length - 1))];
      data.push({
        name: typeItem.name,
        value: [index, baseValue, baseValue + 1],
        itemStyle: {
          normal: {
            color: typeItem.color,
          },
        },
      });
      baseValue += 1;
    }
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

// const categoryIndex = api.value(0);
// const start = api.coord([categoryIndex, api.value(1)]);
// const end = api.coord([categoryIndex, api.value(2)]);
// const width = api.size([0, 1])[0] * 0.6;

// const rectShape = echarts.graphic.clipRectByRect(
//   {
//     x: start[0] - width / 2,
//     y: end[1],
//     width: width,
//     height: start[1] - end[1],
//   },
//   {
//     x: params.coordSys.x,
//     y: params.coordSys.y,
//     width: params.coordSys.width,
//     height: params.coordSys.height,
//   },
// );
