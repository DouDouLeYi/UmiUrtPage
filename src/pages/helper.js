import _ from 'lodash';
import moment from 'moment';
import { mqttCentre } from '#/utils/mqttCentre';
import { isTRDate } from '#/utils/attribute';
import { ImageRes } from '@/assets/img/control/index';

const TIME_FORMAT = 'YYYY/MM/DD HH:mm';

export let env = CLIENT_ENV === 'dev' ? 'test' : CLIENT_ENV;

export const clientMqtt = (obj = {}) => {
  /**
   * @param side { string } 端类型
   * @param value { string } topic
   */
  const { list = [], callBack, prefix = 'power', deptNum = '', deptId = '' } = obj;
  list.forEach((t) => {
    let topic = '';
    let topicWildcard = undefined;
    switch (t?.mqttType) {
      case 'uuid':
        topic = t?.topic || '';
        break;
      case 'power':
        topic = deptId || '';
        break;
      case 'centralized':
        topic = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${deptNum ? '/' : ''}${
          deptNum || ''
        }${t?.value || ''}`;
        topicWildcard = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${deptNum ? '/' : ''}${
          deptNum || ''
        }`;
        break;
      case 'photovoltaic':
        topic = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${t?.value || ''}`;
        topicWildcard = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}`;
        break;
      case 'energy':
        topic = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${t?.value || ''}`;
        topicWildcard = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}`;
        break;
      case 'common':
        if (_.isArray(t.value)) {
          topic = t.value.map((n) => {
            return `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${t?.deptNum ? '/' : ''}${
              t?.deptNum || ''
            }${n || ''}`;
          });
        } else {
          topic = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${t?.deptNum ? '/' : ''}${
            t?.deptNum || ''
          }${t?.value || ''}`;
          topicWildcard = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${
            t?.deptNum ? '/' : ''
          }${t?.deptNum || ''}`;
        }
        break;
      default:
        topic = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${deptNum ? '/' : ''}${
          deptNum || ''
        }${t?.value || ''}`;
        topicWildcard = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${deptNum ? '/' : ''}${
          deptNum || ''
        }`;
        break;
    }
    mqttCentre.subscribe(
      `${prefix}${t?.key}`,
      topic,
      callBack,
      t.isWildcard ?? false ? topicWildcard : undefined,
    );
  });
};
export const clearMqtt = (obj = {}) => {
  const { list = [], prefix = 'power' } = obj;
  list.forEach((n) => {
    mqttCentre.unsubscribe(`${prefix}${n?.key}`);
  });
};

export const ENUM_OPERATE_CODE = {
  OPERATE_PHOTOVOLTAIC: 'photovoltaic', //光伏
  OPERATE_STATION: 'DeptView', // 场站视图
  OPERATE_DIAGRAM: 'WiringDiagram', // 一次接线图
  OPERATE_FAN_MATRIX: 'DeptFanView', // 风机矩阵视图
  OPERATE_MATRIX_VIEW: 'MatrixView', // 储能矩阵视图
  OPERATE_MAP_VIEW: 'MapView', // 储能地图视图
};

//场站类型
export const STATIONTYPE_ENUM = {
  CENTRALIZED: 'Centralized', //风电场
  PHOTOVOLTAICPV: 'PhotovoltaicPV', //光伏场站
  ENERGYSCREENMONITORING: 'EnergyScreenMonitoring', //储能
};

//公用接口请求URL前缀
export const URL_REQUEST_ENUM = {
  PV_CONTROL: 'pv-control', //光伏的
  ENERGYSTORAGE: 'energystorage', //储能的
};

//场站对应接口前缀
export const STATION_URL_ENUM = {
  [STATIONTYPE_ENUM.PHOTOVOLTAICPV]: URL_REQUEST_ENUM.PV_CONTROL, //光伏对应前缀
  [STATIONTYPE_ENUM.ENERGYSCREENMONITORING]: URL_REQUEST_ENUM.ENERGYSTORAGE, //储能对应前缀
};

// tab视图
export const ENUM_OPERATE_VIEW = {
  [ENUM_OPERATE_CODE.OPERATE_PHOTOVOLTAIC]: {
    url: require('@/assets/img/control/icon_station.png'),
    name: '光伏',
  },

  [ENUM_OPERATE_CODE.OPERATE_STATION]: {
    url: require('@/assets/img/control/icon_station.png'),
    name: '场站视图',
  },

  [ENUM_OPERATE_CODE.OPERATE_DIAGRAM]: {
    url: require('@/assets/img/control/icon_line.png'),
    name: '一次接线图',
  },

  [ENUM_OPERATE_CODE.OPERATE_FAN_MATRIX]: {
    url: require('@/assets/img/control/icon_matrix.png'),
    name: '风机矩阵',
  },

  [ENUM_OPERATE_CODE.OPERATE_MAP_VIEW]: {
    url: require('@/assets/img/control/icon_energy_amap.png'),
    name: '地图视图',
  },

  [ENUM_OPERATE_CODE.OPERATE_MATRIX_VIEW]: {
    url: require('@/assets/img/control/icon_energy_matrix.png'),
    name: '矩阵视图',
  },
};

export const MAIN_DEPT_SWITCH_ENUM = {
  ENUM_SELECT: 'select',
  ENUM_SEARCH: 'search',
};

export const WEIGHT_ENUM = {
  SERIOUS: {
    code: 'SERIOUS',
    color: '#F21821',
    val: '严重',
    background: '#F21821',
  },
  GENERAL: {
    code: 'GENERAL',
    color: '#FA752B',
    val: '一般',
    background: '#44372f',
  },
  SLIGHT: {
    code: 'SLIGHT',
    color: '#30D485',
    val: '轻微',
    background: '#27513E',
  },
  level_one: {
    code: 'level_one',
    color: '#F21821',
    val: '严重',
    background: '#F21821',
    backgroundText: '#fff',
  },
  level_two: {
    code: 'level_two',
    color: '#FA752B',
    val: '一般',
    background: '#44372f',
  },
};

// 设备状态
export const EQUIPMENT_STATUS_ENUM = {
  ENUM_RUN: 'run', // 运行
  ENUM_SHUTDOWN: 'shutDown', // 停机
  ENUM_ALERT: 'alert', // 告警
  ENUM_COMLOSS: 'comloss', // 通讯中断
  ENUM_STANDBY: 'standby', // 待机
  ENUM_FAULT: 'fault', // 故障
  ENUM_INFORM: 'inform', // 告知
  ENUM_REMIND: 'remind', // 运行提醒
  ENUM_LIMITPOWER: 'limitPower', // 限功率
  ENUM_DISPERSIONRATENORMAL: 'dispersionRateNormal', // 离散率正常
  ENUM_ZEROCURRENT: 'zeroCurrent', // 零电流
  ENUM_DISPERSIONRATEGOOD: 'dispersionRateGood', // 离散率良好
  ENUM_DISPERSIONRATEABNORMAL: 'dispersionRateAbnormal', // 离散率异常
  ENUM_DISPERSIONRATEBAD: 'dispersionRateBad', // 离散率差
  ENUM_NORMAL: 'normal', // 正常
  ENUM_DATAEXCEPTION: 'dataException', // 数据异常
  ENUM_CHARGE: '充电', // 充电
  ENUM_DISCHARGE: '放电', // 放电
  ENUM_KAILU: '非充非放', // 放电
  ENUM_UNNORMAL: 'unnormal', // 放电
  ENUM_FAN_STATUS_RUN: 'run',
  ENUM_FAN_STATUS_PLAN_SHUT_DOWN: 'planShutdown',
  ENUM_FAN_STATUS_WRONG_PLAN_SHUT_DOWN: 'wrongPlanShutdown',
  ENUM_FAN_STATUS_LIMIT_SHUTDOWN: 'limitShutdown',
};

export const EQUIPMENT_STATUS_INFO = {
  [EQUIPMENT_STATUS_ENUM.ENUM_RUN]: {
    name: '运行',
    color: '#30D485',
    bgColor: '#30D485',
    statusColor: '#30D485',
    opacity: 20,
    modalOpacity: 80,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_RUN,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_SHUTDOWN]: {
    name: '停机',
    color: '#FD4F43',
    bgColor: '#FD4F43',
    statusColor: '#FD4F43',
    opacity: 20,
    modalOpacity: 80,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_SHUTDOWN,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_INFORM]: {
    name: '告知',
    color: '#18A0FB',
    bgColor: '#18A0FB',
    statusColor: '#18A0FB',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_INFORM,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_REMIND]: {
    name: '运维提醒',
    color: '#FF9C64',
    bgColor: '#FF9C64',
    statusColor: '#FF9C64',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_INFORM,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_ALERT]: {
    name: '告警',
    color: '#FFD60A',
    bgColor: '#FFD60A',
    statusColor: '#FFD60A',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_ALERT,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_COMLOSS]: {
    name: '通讯中断',
    color: '#000000',
    bgColor: '#9DA0A6',
    statusColor: '#878B93',
    modalOpacity: 80,
    opacity: '',
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_COMLOSS,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_STANDBY]: {
    name: '待机',
    color: '#000000',
    bgColor: '#FFFFFF',
    statusColor: '#FFFFFF',
    modalOpacity: 80,
    opacity: '',
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_STANDBY,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_FAULT]: {
    name: '故障',
    color: '#FA752B',
    bgColor: '#FA752B',
    statusColor: '#FA752B',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_FAULT,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_LIMITPOWER]: {
    name: '限功率',
    color: '#BF5AF2',
    bgColor: '#BF5AF2',
    statusColor: '#BF5AF2',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_LIMITPOWER,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATENORMAL]: {
    name: '离散率正常',
    color: '#30D485',
    bgColor: '#30D485',
    statusColor: '#30D485',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATENORMAL,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_ZEROCURRENT]: {
    name: '零电流',
    color: '#FD4F43',
    bgColor: '#FD4F43',
    statusColor: '#FD4F43',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_ZEROCURRENT,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEGOOD]: {
    name: '离散率良好',
    color: '#18A0FB',
    bgColor: '#18A0FB',
    modalOpacity: 80,
    statusColor: '#18A0FB',
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEGOOD,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEABNORMAL]: {
    name: '离散率异常',
    color: '#FFD60A',
    bgColor: '#FFD60A',
    statusColor: '#FFD60A',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEABNORMAL,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEBAD]: {
    name: '离散率差',
    color: '#FA752B',
    bgColor: '#FA752B',
    statusColor: '#FA752B',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_DISPERSIONRATEBAD,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_NORMAL]: {
    name: '正常',
    color: '#30D485',
    bgColor: '#30D485',
    statusColor: '#30D485',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_NORMAL,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DATAEXCEPTION]: {
    name: '数据异常',
    color: '#FD4F43',
    bgColor: '#FD4F43',
    statusColor: '#FD4F43',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_DATAEXCEPTION,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_RUN]: {
    name: '运行',
    color: '#30D485',
    bgColor: '#30D485',
    statusColor: '#30D485',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_RUN,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_CHARGE]: {
    name: '充电',
    color: '#30D485',
    bgColor: '#30D485',
    statusColor: '#30D485',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_CHARGE,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_DISCHARGE]: {
    name: '放电',
    color: '#FA752B',
    bgColor: '#FA752B',
    statusColor: '#FA752B',
    opacity: 20,
    modalOpacity: 80,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_DISCHARGE,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_KAILU]: {
    name: '开路',
    color: '#9DA0A6',
    bgColor: '#9DA0A6',
    modalOpacity: 80,
    statusColor: '#9DA0A6',
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_KAILU,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_RUN]: {
    color: '#30D485',
    name: '运行正常',
    bgColor: '#30D485',
    statusColor: '#30D485',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_RUN,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_PLAN_SHUT_DOWN]: {
    color: '#FF9F0A',
    name: '计划停机',
    bgColor: '#FF9F0A',
    statusColor: '#FF9F0A',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_PLAN_SHUT_DOWN,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_WRONG_PLAN_SHUT_DOWN]: {
    color: '#FD4F43',
    name: '非计划停机',
    bgColor: '#FD4F43',
    statusColor: '#FD4F43',
    modalOpacity: 80,
    opacity: 20,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_WRONG_PLAN_SHUT_DOWN,
  },
  [EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_LIMIT_SHUTDOWN]: {
    color: '#BF5AF2',
    name: '限电停机',
    bgColor: '#BF5AF2',
    statusColor: '#BF5AF2',
    opacity: 20,
    modalOpacity: 80,
    url: '',
    type: EQUIPMENT_STATUS_ENUM.ENUM_FAN_STATUS_LIMIT_SHUTDOWN,
  },
};

export const iconUrl = '//at.alicdn.com/t/font_2359496_m0s83l1oek9.js'; //集控的
export const energyIconUrl = '//at.alicdn.com/t/font_2827821_eo8ubw3w8r.js'; //储能的

export let PARTS_ENUM = {};
export function setParts(res = {}) {
  PARTS_ENUM = res;
}

export const itemSize = ({ height = 0, width = 0, oW = 140, oH = 60 }, autoH = false) => {
  let lastWidth = width - 5;
  let wNum = Math.floor(lastWidth / oW);
  let lW = Math.floor(lastWidth / wNum);
  let hNum = 0;
  let lH = 0;
  if (autoH) {
    hNum = Math.ceil((height - 2) / oH);
    lH = Math.floor((height - 2) / hNum);
  }
  return { width: lW - 1, height: autoH ? lH : Math.floor((oH * lW) / oW) };
};

// 计算首页筛选数量
export const setPartsNum = (data = {}) => {
  let all = {},
    obj = {};
  _.map(Object.keys(data), (_t) => {
    // 场
    let list = _.map(Object.keys(data[_t]), (_s) => {
      // 设备
      let slide = { ...data[_t][_s] },
        count = 0,
        status = {};
      _.map(Object.keys(slide?.status) || [], (_n) => {
        // 计算每个场设备集合的数量
        status[_n] = { ...(slide?.status[_n] || {}) };
        count += status[_n]?.count || 0;
      });
      slide.count = count;

      if (all[_s]) {
        if (Object.keys(data[_t][_s]?.status)?.length) {
          _.map(Object.keys(data[_t][_s]?.status), (_n) => {
            // 计算全部场设备状态的数量
            const _count = data[_t][_s]?.status[_n]?.count || 0;
            if (all[_s].status[_n]) {
              all[_s].status[_n].count += _count;
            } else {
              all[_s].status = { ...(status || {}) };
            }
          });
        }
        all[_s].count += slide.count || 0; // 计算全部场设备集合的数量
      } else {
        all[_s] = {
          ...slide,
          status: { ...(status || {}) },
          code: _s,
        };
      }
      return { ...slide };
    });
    obj[_t] = {};
    _.map(list || [], (_l) => {
      // 重置数据
      obj[_t][_l?.assetType] = { ..._l };
    });
  });
  obj.all = { ...all };
  return obj || {};
};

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
    },
    _xXaix = [];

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
          <span style="margin-left:5px;color:#ffffff">${val.seriesName} ${Number(
                val?.value || '0',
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
