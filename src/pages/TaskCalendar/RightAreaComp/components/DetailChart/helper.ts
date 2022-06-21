import moment from 'moment';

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
