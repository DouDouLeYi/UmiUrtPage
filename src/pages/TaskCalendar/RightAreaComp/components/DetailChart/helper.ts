import { values } from 'lodash';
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

export const getdemoOption = () => {
  const data: {
    name: string;
    value: number[];
    itemStyle: object;
  }[] = [];
  const dataCount = 10;
  const startValue = 1;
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
    const start = api.coord([api.value(1), xAxisDataIndex]);
    const end = api.coord([api.value(2), xAxisDataIndex]);
    const width = api.size([0, 1])[0] * 0.6;
    const rectShape = echarts.graphic.clipRectByRect(
      {
        x: start[0],
        y: start[1] - (end[0] - start[0]) / 2,
        width: width,
        height: end[0] - start[0],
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
