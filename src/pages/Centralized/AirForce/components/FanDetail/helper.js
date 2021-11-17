import styles from './style.less';
import { isTRDate } from '#/utils/attribute';
import moment from 'moment';
import { ImageRes } from '@/assets/img/control/index';
import { FAN_STATUS_ENUM } from '@/pages/Centralized/helper';

export const UNIT_ENUM = {
  UNIT_ONE: 'BianJiang',
  UNIT_TWO: 'FaDianJi',
  UNIT_THREE: 'ChiLunXiang',
  UNIT_FOUR: 'JiCang',
  UNIT_FIVE: 'PianHang',
  UNIT_SIX: 'YeLun',
};

export const UNIT_LIST = {
  [UNIT_ENUM.UNIT_ONE]: { styleText: styles.unit_one, title: '变桨', code: UNIT_ENUM.UNIT_ONE },
  [UNIT_ENUM.UNIT_TWO]: { styleText: styles.unit_three, title: '发电机', code: UNIT_ENUM.UNIT_TWO },
  [UNIT_ENUM.UNIT_THREE]: {
    styleText: styles.unit_two,
    title: '齿轮箱',
    code: UNIT_ENUM.UNIT_THREE,
  },
  [UNIT_ENUM.UNIT_FOUR]: {
    styleText: styles.unit_four,
    title: '机舱',
    isPre: true,
    code: UNIT_ENUM.UNIT_FOUR,
  },
};

export const MARKER_LABEL_ENUM = {
  FaultEn: 'fault',
  WarnEn: 'alert',
  DefectEn: 'defect',
  WorkTicketEn: 'workTicket',
};

export const OPESTATUS_OBJ = {
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN]: { color: '#30D485', title: '运行正常' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_PLAN_SHUT_DOWN]: { color: '#FF9F0A', title: '计划停机' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN]: { color: '#FD4F43', title: '非计划停机' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_STANDBY]: { color: '#18A0FB', title: '待机' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_COMLOSS]: { color: '#9DA0A6', title: '通讯终端' },
  [FAN_STATUS_ENUM.FAN_STATUS_ENUM_LIMIT_SHUTDOWN]: { color: '#BF5AF2', title: '限电停机' },
};

const TIME_FORMAT = 'YYYY/MM/DD HH:mm';

export const getOption = (data, showTick, rightData, left, bottom, right = 15) => {
  let lastData =
    data &&
    data.map(val => {
      return {
        name: val.name,
        type: 'line',
        showSymbol: false,
        data: val.list.map(bal => {
          let nameStr = isTRDate(Number(bal.title))
            ? moment(Number(bal.title)).format(TIME_FORMAT)
            : bal.title;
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
      top: '25',
      bottom: bottom,
    },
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
      formatter: function(params) {
        let nameStr = params[0]?.axisValue;
        if (nameStr && isTRDate(Number(nameStr))) {
          nameStr = moment(Number(nameStr)).format(TIME_FORMAT);
        }
        let str = `<div style="padding-left:5px;padding-right:5px;padding-top:5px;padding-bottom:5px;backdrop-filter:blur(10px);font-size:12px;border-radius:5px";background-color: #383B3E">
              <div style="color:#ffffff"><img src=${ImageRes.time_block} style="margin-right:4px;width:14px;height:auto;" />${nameStr}</div>`;
        params.forEach(val => {
          str += `<div><span style="width:8px;height:8px;background-color:${val.color};border-radius:50%;margin-top:5px;margin-left:2px;display:inline-block;"></span>
          <span style="margin-left:5px;color:#ffffff">${val.seriesName} ${val.value[1]}</span></div>`;
        });
        str += `</div>`;
        return str;
      },
    },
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
        show: true,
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
        // name: 'MW',
        nameTextStyle: {
          fontSize: '12',
          color: '#9DA0A6',
        },
        nameLocation: 'end',
        position: 'left',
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
        // name: 'm/s',
        nameTextStyle: {
          fontSize: '12',
          color: '#9DA0A6',
        },
        position: 'right',
        // 去掉 y 轴坐标轴
        splitLine: {
          show: false,
        },
        // 去掉 y轴数字
        axisLine: {
          show: true,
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
    ],
    series: lastData,
  };
};
