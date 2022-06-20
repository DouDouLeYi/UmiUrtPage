import moment from 'moment';

export const getOption = () => {
  const xAxisData: string[] = [];
  const data1: number[] = [];
  const data2: number[] = [];
  const data3: number[] = [];
  const data4: number[] = [];
  for (let i = 30; i > 0; i--) {
    xAxisData.push(
      moment()
        .subtract(i - 1, 'days')
        .format('MM/DD'),
    );
    data1.push(+(Math.random() * 20).toFixed());
    data2.push(+(Math.random() * 15).toFixed());
    data3.push(+(Math.random() + 20).toFixed());
    data4.push(+(Math.random() * 10).toFixed());
  }
  const data1Total: number = data1.reduce((pre, cur) => pre + cur, 0);
  const data2Total: number = data2.reduce((pre, cur) => pre + cur, 0);
  const data3Total: number = data3.reduce((pre, cur) => pre + cur, 0);
  const data4Total: number = data4.reduce((pre, cur) => pre + cur, 0);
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
            return `${name} : ${data1Total}`;
          case '缺陷':
            return `${name} : ${data2Total}`;
          case '普通':
            return `${name} : ${data3Total}`;
          case '巡检':
            return `${name} : ${data4Total}`;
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
      //   console.log(parmars);
      //   return null;
      // },
      // },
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
