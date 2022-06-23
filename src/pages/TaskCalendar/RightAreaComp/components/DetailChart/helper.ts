import moment from 'moment';
import _ from 'lodash';
import * as echarts from 'echarts';
export const getDemoOption = (echartData) => {
  const xAxisData: string[] = [];
  for (let i = 30; i > 0; i--) {
    xAxisData.push(
      moment()
        .subtract(i - 1, 'days')
        .format('MM/DD'),
    );
  }
  const emphasisStyle = {
    itemStyle: {
      shadowBlur: 10,
      shadowColor: 'rgba(0,0,0,0.3)',
    },
  };
  const option = {
    legend: {
      data: [
        {
          name: '故障',
          itemStyle: {
            color: '#FD4F43',
          },
        },
        {
          name: '缺陷',
          itemStyle: {
            color: '#FA752B',
          },
        },
        {
          name: '普通',
          itemStyle: {
            color: '#18A0FB',
          },
        },
        {
          name: '巡检',
          itemStyle: {
            color: '#30D485',
          },
        },
      ],
      bottom: 0,
      itemWidth: 15,
      itemHeight: 8,
      formatter: function (name) {
        switch (name) {
          case '故障':
            return `${name} : ${echartData?.data1?.total ?? 0}`;
          case '缺陷':
            return `${name} : ${echartData?.data2?.total ?? 0}`;
          case '普通':
            return `${name} : ${echartData?.data3?.total ?? 0}`;
          case '巡检':
            return `${name} : ${echartData?.data4?.total ?? 0}`;
        }
      },
      textStyle: {
        color: '#D8D8D8',
      },
    },
    grid: {
      left: 0,
      right: 0,
      top: 10,
      bottom: 30,
      containLabel: true,
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#222629',
      borderWidth: 0,
    },
    xAxis: {
      data: xAxisData,
      axisLine: { onZero: true },
      splitArea: { show: false },
    },
    yAxis: {
      max: 50,
      splitLine: {
        show: true,
        lineStyle: {
          color: ['#5A5A5A'],
          width: 1,
          type: 'solid',
        },
      },
    },
    series: [
      {
        name: '故障',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data1?.list ?? [],
      },
      {
        name: '缺陷',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data2?.list ?? [],
      },
      {
        name: '普通',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data3?.list ?? [],
      },
      {
        name: '巡检',
        type: 'bar',
        stack: 'one',
        barWidth: 12,
        emphasis: emphasisStyle,
        data: echartData?.data4?.list ?? [],
      },
    ],
  };
  return option;
};

export const TYPES = {
  guzhang: {
    name: '故障',
    key: 'guzhang',
    color: '#FD4F43',
  },
  quexian: {
    name: '缺陷',
    key: 'quexian',
    color: '#FA752B',
  },
  putong: {
    name: '普通',
    key: 'putong',
    color: '#18A0FB',
  },
  xunjian: {
    name: '巡检',
    key: 'xunjian',
    color: '#30D485',
  },
};
interface rowType {
  name: string;
  value: (number | string)[];
  itemStyle: object;
  oneTask: any;
}

export const getOption = (echartsData) => {
  let totalList: any[] = [];
  for (const key in echartsData) {
    const element = echartsData[key];
    totalList = [...totalList, ...element];
  }
  const dateGoup = _.groupBy(totalList, (o) => o.date);
  const data: rowType[] = [];
  const startValue = 0;
  const xAxisData: string[] = [];
  for (let i = 30; i > 0; i--) {
    xAxisData.push(
      moment()
        .subtract(i - 1, 'days')
        .format('MM/DD'),
    );
  }
  for (const date in dateGoup) {
    const taskList = dateGoup[date];
    let baseValue = startValue;
    const typeOfDate = _.groupBy(taskList, (v) => v.type);
    const sortList: { key: string; num: number }[] = [];
    for (const key in typeOfDate) {
      sortList.push({
        key,
        num: typeOfDate[key].length,
      });
    }
    _.sortBy(sortList, ['num']).forEach((oneTypeTask) => {
      typeOfDate[oneTypeTask.key].forEach((oneTask) => {
        data.push({
          name: oneTypeTask.key,
          value: [date, baseValue, baseValue + 1],
          oneTask,
          itemStyle: {
            normal: {
              color: TYPES[oneTypeTask.key].color,
            },
          },
        });
        baseValue += 1;
      });
    });
  }
  function renderItem(params, api) {
    const xAxisDataIndex = api.value(0); //获取x轴类目的index
    const start = api.coord([xAxisDataIndex, api.value(1)]);
    const end = api.coord([xAxisDataIndex, api.value(2)]);
    const width = api.size([0, 1])[0] * 0.6;
    const rectShape = echarts.graphic.clipRectByRect(
      {
        x: start[0] - width / 2,
        y: end[1],
        width: width,
        height: start[1] - end[1],
      },
      {
        x: params.coordSys.x,
        y: params.coordSys.y,
        width: params.coordSys.width,
        height: params.coordSys.height,
      },
    );
    return (
      rectShape && {
        type: 'rect',
        transition: ['shape'],
        shape: rectShape,
        style: api.style(),
      }
    );
  }
  return {
    grid: {
      left: 0,
      right: 0,
      top: 10,
      bottom: 0,
      containLabel: true,
    },
    xAxis: {
      data: xAxisData,
    },
    yAxis: {
      min: 0,
      minInterval: 1,
      scale: true,
      splitLine: {
        show: true,
        lineStyle: {
          color: ['#5A5A5A'],
          width: 1,
          type: 'solid',
        },
      },
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#222629',
      borderWidth: 0,
      formatter: (parmars: any) => {
        const text: string = `<div style="padding:5px; border-radius: 5px;
        background-color: #222629;font-size: 12px;">
        <div style="margin-bottom:7px;display:flex;align-items:center;"><div style="color:#A7A8A9;width:30%;text-align:left;">场站名称</div> <div style="width:70%;padding-left:5px;color:white">${parmars.data.oneTask.stationName}</div></div>
        <div style="margin-bottom:7px;display:flex;align-items:center;"><div style="color:#A7A8A9;width:30%;text-align:left;">任务</div> <div style="width:70%;padding-left:5px;color:white">${parmars.data.oneTask.task}</div></div>
        <div style="display:flex;align-items:center;"><div style="color:#A7A8A9;width:30%;text-align:left;">负责人</div> <div style="width:70%;padding-left:5px;color:white">${parmars.data.oneTask.fuzeren}</div></div>
      </div>`;
        return text;
      },
    },
    series: [
      {
        type: 'custom',
        renderItem: renderItem,
        itemStyle: {
          opacity: 0.8,
        },
        encode: {
          y: [1, 2],
          x: 0,
        },
        data: data,
      },
    ],
  };
};
