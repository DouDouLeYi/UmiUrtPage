import { isTRDate } from '#/utils/attribute';
import moment from 'moment';
import { ImageRes } from '@/assets/img/control/index';

const TIME_FORMAT = 'YYYY/MM/DD HH:mm';

export const getSwiperEcharts = (
  data,
  nodeList,
  left = 0,
  bottom = 0,
  right = 0,
  isXshow = true,
  showTool = true,
  text,
) => {
  let _yXaix = {
      1: { type: 'value', name: '', show: false },
    },
    _xXaix = [];

  if (nodeList?.length) {
    _yXaix = {};
    nodeList.forEach((val) => {
      if (!_yXaix[val?.unit]) {
        _yXaix[val?.unit] = { type: 'value', name: val?.unit || '', show: false };
      }
    });
  }
  let seriesData =
    data &&
    data.map((val, ind) => {
      return {
        yAxisIndex: ind ? 1 : 0,
        name: val.name,
        type: 'line',
        showSymbol: false,
        data: val.list.map((bal) => {
          let nameStr = isTRDate(Number(bal.time))
            ? moment(Number(bal.time)).format(TIME_FORMAT)
            : bal.time;
          if (!_xXaix.includes(nameStr)) {
            _xXaix.push(nameStr);
          }

          return bal.value * 1;
        }),
        color: val.color,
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
        connectNulls: true,
        smooth: true,
      };
    });

  let formatVal = 'YYYY/M/D HH:mm:ss';
  return {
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
    // 设置划过展示的涂层
    grid: {
      containLabel: true,
      left,
      right: right,
      top: '5',
      bottom: bottom,
    },
    tooltip: showTool
      ? {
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
            let str = `<div style="padding-left:5px;padding-right:5px;padding-top:5px;padding-bottom:5px;backdrop-filter:blur(10px);font-size:12px;border-radius:5px">
            <div style="color:#ffffff"><img src=${ImageRes.time_block} style="margin-right:4px;width:14px;height:auto;" />${nameStr}</div>`;
            params.forEach((val) => {
              str += `<div><span style="width:8px;height:8px;background-color:${val.color};border-radius:50%;margin-top:5px;margin-left:2px;display:inline-block;"></span><span style="margin-left:5px">${val.seriesName} ${val.value[1]}</span></div>`;
            });
            str += `</div>`;
            return str;
          },
        }
      : {},
    splitLine: {
      show: true,
      interval: 'auto',
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: _xXaix,
      show: false,
      min: moment().startOf('day').format(formatVal),
      max: moment().add(1, 'days').startOf('day').format(formatVal),
      splitNumber: 3,
      splitLine: {
        show: isXshow,
        lineStyle: {
          // 使用深浅的间隔色
          color: ['#3B414D'],
        },
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        showMaxLabel: true,
        formatter(val) {
          return moment().isSame(moment(val), 'd') ? moment(val).format('HH:mm') : '24:00';
        },
      },
      axisLine: {
        show: false,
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
    yAxis: Object.values(_yXaix || {}),
    series: seriesData,
  };
};

/**
 * @description: 加法
 * @param {*} a1
 * @param {*} a2
 * @return {*}
 */
export function numAdd(a1, a2) {
  let num1 = Number(a1);
  let num2 = Number(a2);
  if (isNaN(num1) || isNaN(num2)) {
    return null;
  }
  const num1Digits = (num1.toString().split('.')[1] || '').length;
  const num2Digits = (num2.toString().split('.')[1] || '').length;
  const baseNum = Math.pow(10, Math.max(num1Digits, num2Digits));
  let n = (num1 * baseNum + num2 * baseNum) / baseNum;
  n = n.toString().split('.')?.[1]?.length ?? 0 > 2 ? Number(n.toFixed(2)) : n;
  return n;
}
/**
 * @description: 保留2位数字
 * @param {*} arg
 * @return {*}
 */
export function onFourReserved(arg) {
  let num = arg;
  if (typeof arg === 'number') {
    num = num.toString().split('.')?.[1]?.length ?? 0 > 2 ? num.toFixed(2) : num;
  } else if (typeof arg === 'string') {
    num = num.split('.')?.[1]?.length ?? 0 > 2 ? num.toFixed(2) : Number(num);
  }
  return num;
}
