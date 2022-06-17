import * as echarts from 'echarts';
import moment from 'moment';
const TIME_FORMAT = 'YYYY/MM/DD';

export const CODE_ENUM = {
  ACCESS_CAPACITY: 'access_capacity', //接入容量
  TOTAL_DAILY_POWER: 'Dept_power_day', //日发电量
  PRLOADCURELIST: 'prLoadCureList', //Pr值趋势
  PR: 'pr', //pr值
};

export const getOption = (timeData) => {
  const data =
    timeData &&
    timeData.map((item) => {
      return [moment(Number(item.time || '')).format(TIME_FORMAT), item?.value || ''];
    });
  return {
    grid: {
      containLabel: true,
      left: -20,
      right: 0,
      bottom: -10,
      top: -20,
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      show: false,
      axisTick: {
        show: false,
      },
      splitLine: {
        show: false,
      },
    },
    yAxis: {
      show: false,
      type: 'value',
      splitLine: {
        show: false,
      },
      boundaryGap: [0, '100%'],
    },
    series: [
      {
        type: 'line',
        // smooth: true,
        symbol: 'none',
        areaStyle: {
          opacity: 0.8,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0.1,
              color: 'rgba(48, 212, 133, 1)',
            },
            {
              offset: 0.4,
              color: 'rgba(48, 212, 133, 0.5)',
            },
            {
              offset: 0.8,
              color: 'rgba(48, 212, 133, 0.2)',
            },
            {
              offset: 1,
              color: 'rgba(36, 39, 42, 0.2)',
            },
          ]),
        },
        lineStyle: {
          color: '#30D485',
          width: 1,
        },
        data: data,
      },
    ],
  };
};
