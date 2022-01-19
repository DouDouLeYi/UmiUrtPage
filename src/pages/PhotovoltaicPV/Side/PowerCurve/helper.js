import { isTRDate } from '#/utils/attribute';
import moment from 'moment';
import { ImageRes } from '@/assets/img/control/index';
const TIME_FORMAT = 'YYYY/MM/DD HH:mm';

export const getOption = (
  data,
  selectResult,
  showTick,
  left,
  bottom,
  right = 15,
  isXshow = true,
  showTool = true,
  showY = true,
) => {
  const isPower = selectResult.includes('实际功率');
  let lastData = Object.values(data?.loadChildren || {})
    ?.filter(_l => !selectResult?.includes(_l?.name))
    .map(val => {
      return {
        name: val.name,
        type: 'line',
        showSymbol: false,
        data: Object.values(val?.listObj || {}).map(bal => {
          let nameStr = isTRDate(Number(bal.time))
            ? moment(Number(bal.time)).format(TIME_FORMAT)
            : bal.time;
          return { name: nameStr, value: [nameStr, bal.value] };
        }),
        color: val.color,
        yAxisIndex: val.yAxisIndex,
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
    // 设置划过展示的涂层
    grid: {
      containLabel: true,
      left: left,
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
          formatter: function(params) {
            let nameStr = params[0]?.axisValue;
            if (nameStr && isTRDate(Number(nameStr))) {
              nameStr = moment(Number(nameStr)).format(TIME_FORMAT);
            }
            let str = `<div style="padding-left:5px;padding-right:5px;padding-top:5px;padding-bottom:5px;backdrop-filter:blur(10px);font-size:12px;border-radius:5px;background-color: #383B3E">
            <div style="color:#ffffff"><img src=${ImageRes.time_block} style="margin-right:4px;width:14px;height:auto;" />${nameStr}</div>`;
            params.forEach(val => {
              str += `<div><span style="width:8px;height:8px;background-color:${
                val.color
              };border-radius:50%;margin-top:5px;margin-left:2px;display:inline-block;"></span>
          <span style="margin-left:5px;color:#ffffff">${val.seriesName} ${Number(
                val.value[1],
              ).toFixed(2)}</span></div>`;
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
      type: 'time',
      boundaryGap: false,
      min: moment()
        .startOf('day')
        .format(formatVal),
      max: moment()
        .add(1, 'days')
        .startOf('day')
        .format(formatVal),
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
    yAxis: [
      {
        type: 'value',
        boundaryGap: false,
        name: isPower ? '' : 'MW',
        nameTextStyle: {
          fontSize: showY ? '11' : '12',
          color: '#9DA0A6',
          align: 'right',
          padding: [0, 7, -3, 0],
        },
        nameLocation: 'end',
        // position: 'left',
        // 去掉 y 轴坐标轴
        splitLine: {
          show: showTick,
          lineStyle: {
            // 使用深浅的间隔色
            color: ['#3B414D'],
          },
        },
        // 去掉 y轴数字
        axisLine: {
          show: showY,
          lineStyle: {
            color: '#3B414D',
          },
        },
        axisLabel: {
          show: showTick,
          textStyle: {
            color: '#9DA0A6',
          },
        },
      },
      {
        type: 'value',
        boundaryGap: false,
        name: selectResult.includes('辐照度') ? '' : 'W/m²',
        nameTextStyle: {
          fontSize: showY ? '11' : '12',
          color: '#9DA0A6',
          align: 'left',
          padding: [0, 0, -3, 7],
        },
        // position: 'right',
        // 去掉 y 轴坐标轴
        splitLine: {
          show: isPower,
          lineStyle: {
            // 使用深浅的间隔色
            color: ['#3B414D'],
          },
        },
        // 去掉 y轴数字
        axisLine: {
          show: showY,
          lineStyle: {
            color: '#3B414D',
          },
        },
        //y轴刻度
        axisLabel: {
          show: showTick,
          textStyle: {
            color: '#9DA0A6',
          },
        },
      },
    ],
    series: lastData,
  };
};
