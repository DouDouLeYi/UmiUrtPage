import styles from './index.less';
import moment from 'moment';
export const adcodeColor = [
  {
    min: 0,
    max: 1,
    color: '#2f7ae6',
  },
  {
    min: 1,
    max: 2,
    color: '#2d75e4',
  },
  {
    min: 2,
    max: 3,
    color: '#2e6ffb',
  },
  {
    min: 3,
    max: 4,
    color: '#275ddd',
  },
  {
    min: 4,
    max: 5,
    color: '#2659db',
  },
  {
    min: 5,
    max: 6,
    color: '#2964e0',
  },
];

export const adcodeObj = {
  520000: {
    num: 1,
    code: '520000',
  }, // 贵州
  540000: {
    num: 1,
    code: '540000',
  }, // 西藏
  530000: {
    num: 1,
    code: '530000',
  }, // 云南
  500000: {
    num: 1,
    code: '500000',
  }, // 重庆
  360000: {
    num: 2,
    code: '360000',
  }, // 江西
  340000: {
    num: 2,
    code: '340000',
  }, // 安徽
  510000: {
    num: 2,
    code: '510000',
  }, // 四川
  350000: {
    num: 2,
    code: '350000',
  }, // 福建
  430000: {
    num: 3,
    code: '430000',
  }, // 湖南
  420000: {
    num: 3,
    code: '420000',
  }, // 湖北
  410000: {
    num: 3,
    code: '410000',
  }, // 河南
  330000: {
    num: 3,
    code: '330000',
  }, // 浙江
  640000: {
    num: 4,
    code: '640000',
  }, // 宁夏
  650000: {
    num: 4,
    code: '650000',
  }, // 新疆
  440000: {
    num: 4,
    code: '440000',
  }, // 广东
  370000: {
    num: 4,
    code: '370000',
  }, // 山东
  450000: {
    num: 5,
    code: '450000',
  }, // 广西
  630000: {
    num: 5,
    code: '630000',
  }, // 青海
  320000: {
    num: 5,
    code: '320000',
  }, // 江苏
  140000: {
    num: 5,
    code: '140000',
  }, // 山西
  460000: {
    num: 2,
    code: '460000',
  }, // 海南
  310000: {
    num: 3,
    code: '310000',
  }, // 上海
  110000: {
    num: 4,
    code: '110000',
  }, // 北京
  130000: {
    num: 1,
    code: '130000',
  }, // 河北
  230000: {
    num: 1,
    code: '230000',
  }, // 黑龙江
  220000: {
    num: 1,
    code: '220000',
  }, // 吉林
  210000: {
    num: 4,
    code: '210000',
  }, // 辽宁
  150000: {
    num: 4,
    code: '150000',
  }, // 内蒙古
  120000: {
    num: 2,
    code: '120000',
  }, // 天津
  620000: {
    num: 1,
    code: '620000',
  }, // 甘肃
  610000: {
    num: 4,
    code: '610000',
  }, // 甘肃
  710000: {
    num: 2,
    code: '710000',
  }, // 台湾
  810000: {
    num: 4,
    code: '810000',
  }, // 香港
  820000: {
    num: 5,
    code: '820000',
  }, // 澳门
};

export const ELECTRIC_QUANTITY_ENUM = {
  charge: {
    name: '年充电电量',
    unit: 'kWh',
    code: 'year',
    src: require('./asset/battery.png'),
    children: [
      {
        name: '月充电电量',
        code: 'month',
      },
      {
        name: '日充电电量',
        code: 'today',
      },
    ],
  },
  discharge: {
    name: '年放电电量',
    unit: 'kWh',
    code: 'year',
    src: require('./asset/electric.png'),
    children: [
      {
        name: '月放电电量',
        code: 'month',
      },
      {
        name: '日放电电量',
        code: 'today',
      },
    ],
  },
};

export const ASSET_TYPE_ENUM = {
  ENUM_DYC: {
    code: 'powerSideNum',
    name: '电源侧',
    color: '#f79838',
    src: require('./asset/dyc.png'),
  },
  ENUM_FHC: {
    code: 'loadSideNum',
    name: '负荷侧',
    color: '#48cfff',
    src: require('./asset/fhc.png'),
  },
};

export const iconUrl = '//at.alicdn.com/t/font_2359496_m0s83l1oek9.js';
export const FS_CHANGE = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange'];
export const REQUEST_ENUM = {
  deviceState: {
    code: 'device_state', // 台数总计
    name: 'deviceState',
    url: '/energyStorage-monitor/chargeDischarge/queryDeviceStatus',
  },
  chargeDischargeCapacity: {
    code: 'charge_discharge_capacity_and_income', // 年充电量
    name: 'chargeDischargeCapacity',
    url: '/energyStorage-monitor/chargeDischarge/queryChargeDischarge',
  },
  stationInformation: {
    code: 'station_information', // 资产概览
    name: 'stationInformation',
    url: '/energyStorage-monitor/deptInfo/queryDeptInfo',
  },
};
export const TOTAL_MESSAGE = {
  capacity: {
    title: '总装机容量',
    unit: 'kWh',
    bottom: {
      title: '电源侧',
      key: 'powerSide',
      color: 'rgb(250, 117, 43)',
    },
  },
  power: {
    title: '总装机功率',
    unit: 'kW',
    bottom: {
      title: '负荷侧',
      key: 'loadSide',
      color: '#48CFFD',
    },
  },
};
export const TOTAL_OTHER_MESSAGE = {
  total: {
    title: '台数总计',
    img: require('./asset/platform.png'),
    percentage: false,
  },
  run: {
    title: '运行',
    img: require('./asset/battery1.png'),
    percentage: true,
  },
  shutdown: {
    title: '停机',
    img: require('./asset/line.png'),
    percentage: true,
  },
  fault: {
    title: '故障',
    img: require('./asset/alert.png'),
    percentage: true,
  },
  commLess: {
    title: '中断',
    img: require('./asset/chain.png'),
    percentage: true,
  },
  standby: {
    title: '待机',
    img: require('./asset/time.png'),
    percentage: true,
  },
};

export const scrollTableConfig = [
  { label: '项目名称', id: 'deptName', width: 0.6 },
  { label: '所在地', id: 'wind_farm_location' },
  { label: '装机容量', id: 'contract_capacity', toFixed: 2 },
  { label: '装机功率', id: 'power', toFixed: 2 },
  { label: '天气', id: 'weather' },
];

export const _renderMarkerContent = (slide = {}) => {
  return `<div
            key="${slide?.deptNum}"
            class="${`${styles.marker_content}`}"
          /><img src="${
            slide?.type ? ASSET_TYPE_ENUM.ENUM_FHC.src : ASSET_TYPE_ENUM.ENUM_DYC.src
          }" class="${`${styles.marker_content_img}`}" /></div>`;
};

export const _renderMarkerInfo = (slide = {}) => {
  return `<div
            key="${slide?.deptNum}"
            class="${`${styles.marker_info}`}"
            style="box-shadow: 0 0 10px 2px ${
              slide?.type ? ASSET_TYPE_ENUM.ENUM_FHC.color : ASSET_TYPE_ENUM.ENUM_DYC.color
            } inset;"
          />${slide?.deptName || ''}</div>`;
};

export const getOption = (obj) => {
  let { historicalCharge = [], historicalDisCharge = [] } = obj;
  historicalCharge = historicalCharge.map((n) => {
    return [n.time, n.value];
  });
  historicalDisCharge = historicalDisCharge.map((n) => {
    return [n.time, n.value];
  });
  let xAxisData = [];
  for (let i = 11; i >= 0; i--) {
    let str = moment().subtract(i, 'months').format('YYYY-MM');
    xAxisData.push(str);
  }
  const option = {
    xAxis: {
      type: 'category',
      data: xAxisData,
      splitLine: {
        show: false,
      },
      offset: 5,
      axisTick: { show: false },
      boundaryGap: false,
      axisLabel: {
        show: true,
        rotate: -40,
        color: 'rgba(255,255,255,.5)',
        fontSize: 10,
      },
    },
    tooltip: {
      show: true,
      backgroundColor: 'rgba(0,0,0,.7)',
      borderWidth: 0,
      trigger: 'axis',
      textStyle: { color: 'rgba(255,255,255,.7)' },
      axisPointer: {
        lineStyle: {
          type: 'solid',
        },
      },
    },
    legend: {
      data: [
        {
          name: '充电',
        },
        {
          name: '放电',
        },
      ],
      textStyle: { color: 'rgba(255,255,255,.7)', fontSize: 10 },
      itemHeight: 8,
      itemWidth: 16,
      left: 0,
    },
    grid: {
      right: '15%',
      top: '13%',
      bottom: '42px',
      left: '5px',
    },
    yAxis: {
      position: 'right',
      type: 'value',
      splitLine: {
        show: false,
      },
      boundaryGap: false,
      axisLabel: { color: 'rgba(255,255,255,.5)', fontSize: 10 },
    },
    series: [
      {
        name: '放电',
        data: historicalDisCharge,
        type: 'line',
        smooth: true,
        itemStyle: { color: '#5B8A95' },
        lineStyle: {
          color: '#5B8A95',
        },
        stack: 'a',
        symbol: 'circle',
        areaStyle: {
          color: 'rgba(91,138,149,.5)',
        },
      },
      {
        name: '充电',
        data: historicalCharge,
        type: 'line',
        smooth: true,
        itemStyle: { color: '#6CF9F9' },
        lineStyle: {
          color: '#6CF9F9',
        },
        stack: 'a',
        symbol: 'circle',
        areaStyle: {
          color: 'rgba(108,249,249,.5)',
        },
      },
    ],
  };
  return option;
};
