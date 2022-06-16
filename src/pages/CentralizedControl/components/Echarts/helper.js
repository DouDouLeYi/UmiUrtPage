import moment from 'moment';
import { ImageRes } from '@/assets/img/control';
import { isTRDate } from '#/utils/attribute';

export const projectTypeCodeModal = {
  风电: 'fd',
  光伏: 'gf',
  储能: 'cn',
};

export const echartsMenuCodeModal = ['CenterMonitor'];

const formatVal = 'YYYY/MM/DD HH:mm:ss',
  TIME_FORMAT = 'YYYY/MM/DD HH:mm';

export const getOptions = function (obj = {}) {
  const seriesOpt = {
      lineStyle: {
        width: 1,
      },
      symbolSize: 2,
      itemStyle: {
        emphasis: {
          // 鼠标经过时：
          padding: 1,
          borderWidth: 2.5,
        },
      },
      smooth: true,
      type: 'line',
      showSymbol: false,
    },
    splitLine = {
      lineStyle: {
        // 使用深浅的间隔色
        color: ['#3B414D'],
      },
    };

  let yAxis = {},
    seriesData = [],
    isD = Object.keys(obj)?.length;

  if (isD < 2) yAxis = { 1: { type: 'value', splitLine }, 2: { type: 'value', splitLine } };
  Object.values(obj)?.forEach((val) => {
    if (isD >= 2 && !yAxis[val?.label]) {
      yAxis[val?.label] = {
        type: 'value',
        splitLine,
      };
    }
    seriesData.push({
      ...seriesOpt,
      name: val?.name || '',
      data: Object.keys(val?.listObj || {})
        .sort()
        ?.map((balKey) => {
          const bal = val?.listObj[balKey];
          let nameStr = isTRDate(Number(bal.title))
            ? moment(Number(bal.title)).format(TIME_FORMAT)
            : bal.title;
          return { name: nameStr, value: [nameStr, bal.value] };
        }),
      ...(val?.curveStyle || {}),
    });
  });

  return {
    grid: {
      containLabel: true,
      left: !isD ? '6%' : 0,
      right: !isD || isD === 1 ? '6%' : 0,
      top: '10%',
      bottom: '5%',
    },
    splitLine: {
      show: true,
      interval: 'auto',
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      min: moment().startOf('day').format(formatVal),
      max: moment().add(1, 'days').startOf('day').format(formatVal),
      splitNumber: 3,
      splitLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        showMaxLabel: true,
        formatter(val) {
          return moment().isSame(moment(val), 'd') ? moment(val).format('HH:mm') : '24:00';
        },
      },
      axisLine: {
        show: false,
        lineStyle: {
          color: '#9DA0A6',
          width: 1,
        },
      },
    },
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
        minSpan: 10,
        throttle: 300,
        filterMode: 'empty',
      },
    ],
    yAxis: Object.values(yAxis || {}),
    tooltip: {
      // 当trigger为’item’时只会显示该点的数据 为’axis’时显示该列下所有坐标轴所对应的数据
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.1)',
      confine: true,
      axisPointer: {
        type: 'line',
        lineStyle: {
          type: 'solid',
          color: '#2AA6FF',
          width: 2,
        },
      },
      borderWidth: 0,
      padding: 0,
      formatter: function (params) {
        let nameStr = params[0]?.axisValue;
        if (nameStr && isTRDate(Number(nameStr))) {
          nameStr = moment(Number(nameStr)).format(TIME_FORMAT);
        }
        let str = `<div style="padding-left:5px;padding-right:5px;padding-top:5px;padding-bottom:5px;backdrop-filter:blur(10px);font-size:12px;border-radius:5px;background-color: #383B3E">
            <div style="color:#ffffff"><img src=${ImageRes.time_block} style="margin-right:4px;margin-top:-2px;width:14px;height:auto;" />${nameStr}</div>`;
        params.forEach((val) => {
          str += `<div><span style="width:8px;height:8px;background-color:${
            val.color
          };border-radius:50%;margin-top:5px;margin-left:2px;display:inline-block;"></span>
          <span style="margin-left:5px;color:#ffffff">${val.seriesName} ${val.value[1].toFixed(
            2,
          )}</span></div>`;
        });
        str += `</div>`;
        return str;
      },
    },
    series: seriesData,
  };
};

export const getSwiperEcharts = function (obj = {}, text = '') {
  const seriesOpt = {
    lineStyle: {
      width: 1,
    },
    symbolSize: 2,
    itemStyle: {
      emphasis: {
        // 鼠标经过时：
        padding: 1,
        borderWidth: 2.5,
      },
    },
    smooth: true,
    type: 'line',
    showSymbol: false,
  };

  let seriesData = [],
    isD = Object.keys(obj)?.length;

  Object.values(obj)?.forEach((val) => {
    seriesData.push({
      ...seriesOpt,
      name: val?.name || '',
      data: Object.keys(val?.listObj || {})
        .sort()
        ?.map((balKey) => {
          const bal = val?.listObj[balKey];
          let nameStr = isTRDate(Number(bal.title))
            ? moment(Number(bal.title)).format(TIME_FORMAT)
            : bal.title;
          return { name: nameStr, value: [nameStr, bal.value] };
        }),
      ...(val?.curveStyle || {}),
    });
  });

  return {
    grid: {
      containLabel: false,
      left: '4%',
      right: '4%',
      top: '4%',
      bottom: '30%',
    },
    title: {
      text,
      left: 'center',
      bottom: 0,
      textStyle: {
        color: '#fff',
        fontSize: 11,
        fontWeight: 'normal',
      },
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      show: false,
      min: moment().startOf('day').format(formatVal),
      max: moment().add(1, 'days').startOf('day').format(formatVal),
      splitNumber: 3,
    },
    yAxis: [
      {
        type: 'value',
        show: false,
      },
      {
        type: 'value',
        show: false,
      },
    ],
    series: seriesData,
  };
};
