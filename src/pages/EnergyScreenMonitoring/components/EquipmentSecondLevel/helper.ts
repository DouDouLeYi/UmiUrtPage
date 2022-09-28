// @ts-nocheck
import _ from 'lodash';
import moment from 'moment';
import { isTRDate } from '#/utils/attribute';
import { ImageRes } from '@/assets/img/control/index';
import { onFourReserved } from '@/pages/EnergyScreenMonitoring/components/SidebarSecondLevel/PowerCurveTwo/helper';

export const DEVICE_MODEL_MODULAR_CODE = {
  // 空调系统
  E1322: {
    realData: 'KongTiaosecondPageAssetRealTimeData', //  实时数据
    lineChart: '', // 实时数据 折线图
    assets: 'E1322secondPageAssetMessage', //  资产信息
  },
  // PCS
  E1321: {
    realData: 'PCSsecondPageAssetRealTimeData', //  实时数据
    lineChart: 'assetLoadCurve', // 实时数据 折线图   PCS折线图暂时
    assets: 'E1321secondPageAssetMessage', //  资产信息
  },
  // RTU
  E0831: {
    realData: 'RTUsecondPageAssetRealTimeData', // 实时数据
    lineChart: '', // 实时数据 折线图
    assets: 'E0831secondPageAssetMessage', //  资产信息
  },
  // 消防
  E0911: {
    realData: 'XiaoFangsecondPageAssetRealTimeData', //  实时数据
    lineChart: '', // 实时数据 折线图
    assets: 'E0911secondPageAssetMessage', //  资产信息
  },
  // 电池系统
  E1331: {
    realData: 'DianChisecondPageAssetRealTimeData', //  实时数据
    lineChart: 'dcAssetLoadCurve', // 实时数据 折线图
    assets: 'E1331secondPageAssetMessage', //  资产信息
  },
};

const TIME_FORMAT = 'YYYY/MM/DD HH:mm';

//公用echarts曲线
/**
 *
 * @param  data //数据
 * @param  showTick //显示Y轴刻度值
 * @param  left //左偏移量
 * @param  bottom //下偏移量
 * @param  right //右偏移量
 * @param  showX //是否显示X轴网格线
 * @param  showTool //是否显示提示窗
 * @param  showY //是否显示Y轴
 * @returns
 */
export const getOption = (
  data,
  nodeList,
  showTick,
  left,
  bottom,
  right = 15,
  showX = true,
  showTool = true,
  showY = true,
) => {
  let _yXaix = {
    1: {
      type: 'value',
      boundaryGap: false,
      name: '',
      nameTextStyle: {
        fontSize: '12',
        color: '#9DA0A6',
        align: 'right',
        padding: [0, 0, -3, 7],
      },
      nameLocation: 'end',
      // 去掉y轴刻度值
      splitLine: {
        show: false,
        lineStyle: {
          // 使用深浅的间隔色
          color: ['#3B414D'],
        },
      },
      // 去掉 y轴数字
      axisLine: {
        show: false,
        lineStyle: {
          color: '#3B414D',
        },
      },
      axisLabel: {
        show: true,
        textStyle: {
          color: '#9DA0A6',
        },
      },
    },
  };
  const _xXaix = [];

  if (data?.length) {
    _yXaix = {};
    data.forEach((val) => {
      const slide = nodeList?.filter((n) => n?.name === val?.name)[0] || {};
      _yXaix[slide?.unit] = {
        type: 'value',
        boundaryGap: false,
        name: slide?.unit || '',
        nameTextStyle: {
          fontSize: '12',
          color: '#9DA0A6',
          align: 'right',
          padding: [0, 0, -3, 7],
        },
        nameLocation: 'end',
        // 去掉y轴刻度值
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
      };
    });
  }
  const seriesData =
    data &&
    data.map((val, ind) => {
      return {
        yAxisIndex: ind ? 1 : 0,
        name: val.name,
        type: 'line',
        showSymbol: false,
        data: val.list.map((bal) => {
          const nameStr: any = isTRDate(Number(bal.time))
            ? moment(Number(bal.time)).format(TIME_FORMAT)
            : bal.time;
          if (!_xXaix.includes(nameStr)) {
            _xXaix.push(nameStr);
          }

          return bal.value;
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

  const formatVal = 'YYYY/M/D HH:mm:ss';
  return {
    // 设置划过展示的涂层
    grid: {
      containLabel: true,
      left,
      right: right,
      top: '25',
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
            let str = `<div style="padding-left:5px;padding-right:5px;padding-top:5px;padding-bottom:5px;backdrop-filter:blur(10px);font-size:12px;border-radius:5px;background-color: #383B3E">
            <div style="color:#ffffff"><img src=${ImageRes.time_block} style="margin-right:4px;width:14px;height:auto;" />${nameStr}</div>`;
            params.forEach((val) => {
              str += `<div><span style="width:8px;height:8px;background-color:${
                val.color
              };border-radius:50%;margin-top:5px;margin-left:2px;display:inline-block;"></span>
          <span style="margin-left:5px;color:#ffffff">${val.seriesName} ${onFourReserved(
                val?.value,
              )}</span></div>`;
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
    xAxis: [
      {
        type: 'category',
        boundaryGap: false,
        data: _xXaix,
        min: moment().startOf('day').format(formatVal),
        max: moment().add(1, 'days').startOf('day').format(formatVal),
        splitNumber: 3,
        splitLine: {
          show: showX,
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
    ],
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
