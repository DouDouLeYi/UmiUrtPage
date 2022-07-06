import moment from 'moment';
import _ from 'lodash';
import * as echarts from 'echarts';

export const TYPES = {
  FH_GZ_TASK: {
    name: '故障',
    key: 'FH_GZ_TASK',
    color: '#FD4F43',
  },
  FH_QX_TASK: {
    name: '缺陷',
    key: 'FH_QX_TASK',
    color: '#FA752B',
  },
  FH_PT_TASK: {
    name: '普通',
    key: 'FH_PT_TASK',
    color: '#18A0FB',
  },
  FH_XJ_TASK: {
    name: '巡检',
    key: 'FH_XJ_TASK',
    color: '#30D485',
  },
};
interface rowType {
  name: string;
  value: (number | string)[];
  itemStyle: object;
  oneTask: any;
}
const xAxisData: string[] = [];
for (let i = 30; i > 0; i--) {
  xAxisData.push(
    moment()
      .subtract(i - 1, 'days')
      .format('MM/DD'),
  );
}

const FORMATTER_TYPE = {
  regionName: {
    key: '区域名称',
  },
  farmName: {
    key: '场站名称',
  },
};

export const getOption = (echartsData, type, showPerson) => {
  let totalList: any[] = [];
  for (const key in echartsData) {
    const element = echartsData[key];
    totalList = [...totalList, ...element];
  }
  const dateGoup = _.groupBy(totalList, (o) => moment(o.taskTime).format('MM/DD'));
  const data: rowType[] = [];
  const startValue = 0;
  for (const date in dateGoup) {
    const taskList = dateGoup[date];
    let baseValue = startValue;
    const typeOfDate = _.groupBy(taskList, (v) => v.taskType);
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
              color: TYPES[oneTypeTask.key]?.color || '',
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
      axisTick: {
        interval: 0,
      },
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
        background-color: #222629;font-size: 12px;min-width:250px;">
        <div style="margin-bottom:7px;display:flex;align-items:center;"><div style="color:#A7A8A9;width:30%;text-align:left;">${
          FORMATTER_TYPE[type].key
        }</div> <div style="width:70%;padding-left:5px;color:white">${
          parmars.data.oneTask[type] || '--'
        }</div></div>
        <div style="margin-bottom:7px;display:flex;align-items:center;"><div style="color:#A7A8A9;width:30%;text-align:left;">任务</div> <div style="width:70%;padding-left:5px;color:white">${
          parmars.data.oneTask.taskName || '--'
        }</div></div>
        ${
          showPerson
            ? `<div style="display:flex;align-items:center;"><div style="color:#A7A8A9;width:30%;text-align:left;">负责人</div> <div style="width:70%;padding-left:5px;color:white">${
                parmars.data.oneTask.completePerson || '--'
              }</div></div>`
            : `<div style="display:flex;align-items:center;"><div style="color:#A7A8A9;width:30%;text-align:left;">任务状态</div> <div style="width:70%;padding-left:5px;color:white">已完成</div></div>`
        }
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
