import moment from 'moment';
import { ImageRes } from '@/assets/img/control/index';

/**
 * 随机颜色
 * @returns string
 */
export const randomColor = () => {
  return `rgb(${[
    Math.round(Math.random() * 160),
    Math.round(Math.random() * 160),
    Math.round(Math.random() * 160),
  ].join(',')})`;
};

export const getOptionF = (info = {}) => {
  const { pageItem = {} } = info;
  let time = {},
    series = [],
    checkObj = {};
  pageItem?.dataList?.forEach((_p) => {
    const insideColor = randomColor();
    let slideData = {
      animation: false,
      sampling: 'lttb',
      legendHoverLink: false,
      selectedMode: false,
      type: 'line',
      smooth: false,
      showSymbol: true,
      name: _p?.name || '',
      code: _p?.code || '',
      itemStyle: {
        color: insideColor,
      },
      data: [],
    };
    if (!checkObj[_p?.code]) {
      checkObj[_p?.code] = {
        code: _p?.code || '',
        name: _p?.name || '',
        unit: _p?.unit || '',
        itemStyle: { color: insideColor },
      };
    }
    _p?.list?.forEach((_l) => {
      if (!time[_l?.time]) {
        time[_l?.time] = moment(_l?.time).format('YYYY/MM/DD HH:mm:ss');
      }
      slideData?.data?.push([_l?.time, _l?.value, _l?.val]);
    });
    series.push({ ...(slideData || {}) });
  });
  let option = {
    title: {
      text: `${pageItem.assetName}`,
      textStyle: { color: '#ffffff', fontSize: 16 },
      padding: [30, 30, 10, 30],
    },
    animation: false,
    backgroundColor: '#222528',
    tooltip: {
      animation: false,
      trigger: 'axis',
      backgroundColor: 'rgba(56, 59, 62)',
      borderColor: 'rgba(56, 59, 62)',
      textStyle: { fontSize: 15, color: 'white', textBorderType: 'solid' },
      axisPointer: {
        crossStyle: { color: '#ffffff' },
        lineStyle: {
          type: 'solid',
          color: '#177ddc',
        },
      },
      confine: true, // 将tooltip框限制在图表的区域内
      formatter: function (params) {
        let htmlStr = '';
        params.forEach((_p, _i) => {
          const xName = moment(_p.axisValue).format('YYYY/MM/DD HH:mm:ss'), //x轴的名称
            seriesName = _p?.seriesName || '- -', //图例名称
            value = _p?.value?.[1] || '- -', //y轴值
            val = _p?.value?.[2] || '', //y轴值
            color = _p?.color || ''; //图例颜色
          if (_i === 0) {
            //x轴的名称
            htmlStr += `<img src=${ImageRes.time_block} style="margin-right:4px;width:14px;height:auto;" />${xName}<br/>`;
          }
          const _value = val ? `${val}(${value})` : value;
          htmlStr += `<div><span style="margin-right:5px;display:inline-block;width:16px;height:8px;border-radius:5px;background-color:${color}"></span>${seriesName}：${_value}</div>`;
        });
        return htmlStr;
      },
    },
    grid: {
      top: '80px',
      left: '30px',
      right: '30px',
      bottom: '50px',
      containLabel: true,
    },
    xAxis: {
      type: 'time',
      // data: Object.values(time)?.sort(),
      boundaryGap: false, //坐标轴两边留白
      splitLine: {
        lineStyle: {
          color: '#d5d5d5',
          type: [5, 10],
          dashOffset: 10,
        },
      },
      axisLabel: {
        color: '#d5d5d5',
        formatter: function (value) {
          let res = value;
          res = moment(res).format('HH:mm');
          return res;
        },
      },
      axisLine: { lineStyle: { color: '#424446', type: [5, 10], dashOffset: 10 } },
      nameLocation: 'end', //坐标轴名称显示位置。
    },
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: '#424446',
          type: [5, 10],
        },
      },
    },
    dataZoom:
      series?.length > 100
        ? [
            {
              type: 'inside',
              start: 0,
              end: 10,
            },
            {
              start: 0,
              end: 10,
            },
          ]
        : [],
    series: series,
  };
  return {
    option,
    checkObj,
  };
};
