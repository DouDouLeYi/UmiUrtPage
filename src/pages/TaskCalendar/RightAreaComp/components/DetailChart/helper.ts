import moment from 'moment';
export const getOption = () => {
  const xAxisData: string[] = [];
  const data1: number[] = [];
  const data2: number[] = [];
  const data3: number[] = [];
  const data4: number[] = [];
  for (let i = 30; i > 0; i--) {
    xAxisData.push(moment().subtract(i, 'days').format('MM/DD'));
    data1.push(+(Math.random() * 20).toFixed(2));
    data2.push(+(Math.random() * 15).toFixed(2));
    data3.push(+(Math.random() + 20).toFixed(2));
    data4.push(+(Math.random() * 10).toFixed(2));
  }
  const data1Total = data1.reduce((pre, curr) => pre + curr, 0);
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
      backgroundColor: '#222629',
      borderWidth: 0,
    },
    xAxis: {
      data: xAxisData,
      axisLine: { onZero: true },
      splitArea: { show: false },
    },
    yAxis: {
      min: 10,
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
        data: data1,
      },
      {
        name: '缺陷',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: data2,
      },
      {
        name: '普通',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: data3,
      },
      {
        name: '巡检',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: data4,
      },
    ],
  };
  return option;
};
