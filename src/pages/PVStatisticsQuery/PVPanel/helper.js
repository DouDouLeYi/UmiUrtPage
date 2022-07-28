import moment from 'moment';
import { isTRDate } from '#/utils/attribute';
import { ImageRes } from '@/assets/img/control';
import { randomRgbColor } from '@/pages/PVStatisticsQuery/helper';

export function getDataStatisticsColumns() {
  return [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      width: 80,
    },
    {
      title: '集团名称',
      dataIndex: 'age1',
      key: 'age1',
      width: 120,
    },
    {
      title: '区域名称',
      dataIndex: 'address2',
      key: 'address2',
      width: 120,
    },
    {
      title: '电场名称',
      dataIndex: 'address3',
      key: 'address3',
      width: 120,
    },
    {
      title: '馈线名称',
      dataIndex: 'address4',
      key: 'address4',
      width: 120,
    },
    {
      title: '设备名称',
      dataIndex: 'address5',
      key: 'address5',
      width: 120,
    },
    {
      title: '型号名称',
      dataIndex: 'address6',
      key: 'address6',
      width: 120,
    },
    {
      title: '统计时间',
      dataIndex: 'address7',
      key: 'address7',
      width: 340,
    },
    {
      title: '风机-风速(m/s)',
      dataIndex: 'address8',
      key: 'address8',
      width: 130,
    },
  ];
}

export function getHistoricalDataColumns() {
  return [
    {
      title: '序号',
      dataIndex: 'ind',
      key: 'ind',
      width: 80,
      fixed: 'left',
    },
    {
      title: '时间',
      dataIndex: 'timeStr',
      key: 'timeStr',
      width: 160,
    },
  ];
}

let formatVal = 'YYYY/M/D HH:mm:ss',
  seriesSlideOptions = {
    lineStyle: {
      width: 1,
    },
    symbolSize: 2,
    itemStyle: {
      emphasis: {
        padding: 1,
        borderWidth: 2.5,
      },
    },
    type: 'line',
    showSymbol: false,
    yAxisIndex: 0,
  };
export function getOptions(list = [], filterObj = {}, loadCureTabs = {}) {
  let obj = {},
    series = [];
  list?.forEach((l) => {
    const timeName = moment(l?.time).format(formatVal),
      keyName = `${l?.assetNum}${l?.label}`;
    if (obj[keyName]) {
      obj[keyName][l?.time] = {
        name: timeName,
        value: [timeName, l?.value],
      };
    } else {
      obj[keyName] = {
        [l?.time]: {
          name: timeName,
          value: [timeName, l?.value],
        },
      };
    }
  });
  Object.keys(obj || {})?.forEach((o) => {
    const sortData = Object.keys(obj[o] || {})?.sort((a, b) => a - b);
    let data = [];
    sortData?.forEach((s) => {
      data.push(obj[o][s] || {});
    });
    series.push({
      ...seriesSlideOptions,
      data,
      name: loadCureTabs[o]?.name || '',
      key: loadCureTabs[o]?.key || '',
      color: loadCureTabs[o]?.color || randomRgbColor(),
    });
  });

  return {
    grid: {
      containLabel: true,
      left: 0,
      right: '2%',
      top: '2%',
      bottom: '8%',
    },
    splitLine: {
      show: true,
      interval: 'auto',
    },
    xAxis: {
      type: 'time',
      boundaryGap: false,
    },
    dataZoom: [
      {
        type: 'inside',
        minSpan: 10,
        throttle: 300,
        filterMode: 'empty',
      },
      {
        type: 'slider',
        throttle: 300,
        filterMode: 'empty',
        height: 20,
        minSpan: 10,
        fillerColor: '#64676940',
        backgroundColor: '#2B2E32',
        borderColor: '#222629',
        dataBackground: {
          lineStyle: {
            color: '#5b5e61',
          },
          areaStyle: {
            color: '#222629',
          },
        },
        selectedDataBackground: {
          lineStyle: {
            color: '#5b5e61',
          },
          areaStyle: {
            color: '#222629',
          },
        },
        labelFormatter: function (value) {
          return moment(value).format('YYYY.M.D HH:mm:ss');
        },
      },
    ],
    yAxis: {
      type: 'value',
      splitLine: {
        lineStyle: {
          color: ['#3B414D'],
        },
      },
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
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: '#2AA6FF00', // 0% 处的颜色
              },
              {
                offset: 0.5,
                color: '#2AA6FF', // 0% 处的颜色
              },
              {
                offset: 1,
                color: '#2AA6FF00', // 100% 处的颜色
              },
            ],
            global: false, // 缺省为 false
          },
        },
      },
      borderWidth: 0,
      padding: 0,
      formatter: function (params) {
        let nameStr = params[0]?.axisValue;
        if (nameStr && isTRDate(Number(nameStr))) {
          nameStr = moment(Number(nameStr)).format('YYYY.M.D HH:mm:ss');
        }
        let str = `<div style="padding:12px;backdrop-filter:blur(10px);font-size:12px;border-radius:5px;">
            <div style="color:#ffffff;display: flex;align-items: center"><img src=${ImageRes.time_block} style="margin-right:4px;width:14px;height:auto;" />${nameStr}</div>`;
        params.forEach((val) => {
          str += `<div><span style="width:8px;height:8px;background-color:${val.color};border-radius:50%;margin-top:5px;margin-left:2px;display:inline-block;"></span><span style="margin-left:5px;color:#ffffff;">${val.seriesName} ${val.value[1]}</span></div>`;
        });
        str += `</div>`;
        return str;
      },
    },
    series,
  };
}
