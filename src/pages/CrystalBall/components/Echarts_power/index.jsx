import React, { Component } from 'react';

import ReactEcharts from 'echarts-for-react';
import PropTypes from 'prop-types';
import { isTRDate } from '#/utils/attribute';
import moment from 'moment';
import { ImageRes } from '@/assets/img/control';

//引入样式

export default class Pdf_bar_column extends Component {
  constructor() {
    super();
    this.state = {};
  }
  componentDidMount() {}
  getOption = () => {
    let { loadCure } = this.props.data,
      yAxis = {},
      formatVal = 'YYYY/M/D HH:mm:ss',
      TIME_FORMAT = 'YYYY/MM/DD HH:mm';
    let lastData = loadCure[0]?.dataList?.map(val => {
      let data = {};
      val?.list?.map(bal => {
        let nameStr = isTRDate(Number(bal.time))
          ? moment(Number(bal.time)).format(TIME_FORMAT)
          : bal.time;
        if (!data[nameStr]) {
          data[nameStr] = { name: nameStr, value: [nameStr, bal.value] };
        }
      });
      return {
        name: val.name,
        type: 'line',
        showSymbol: false,
        data: Object.values(data || {}),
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

    loadCure[0]?.nodeList?.forEach(n => {
      if (!yAxis[n?.unit]) {
        yAxis[n?.unit] = {
          type: 'value',
          boundaryGap: false,
          name: n?.unit || '',
          nameTextStyle: {
            fontSize: 12,
            color: '#737373',
            padding: [0, 0, 40, -5],
          },
          nameLocation: 'end',
          axisTick: false,
          axisLine: {
            show: false,
          },
          axisLabel: {
            show: true,
            margin: 20,
            textStyle: {
              color: '#888E95',
              fontSize: '12',
              align: 'center',
            },
          },
          min: 0,
          splitNumber: 3,
        };
      }
    });

    let option = {
      grid: {
        containLabel: true,
        top: 8,
        left: 10,
        right: 10,
        bottom: 4,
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
      xAxis: {
        type: 'time',
        nameGap: 10,
        boundaryGap: false,
        min: moment()
          .startOf('day')
          .format(formatVal),
        max: moment()
          .add(1, 'days')
          .startOf('day')
          .format(formatVal),
        splitNumber: 3,
        axisLine: {
          lineStyle: {
            color: '#888E95',
            width: 1, //这里是坐标轴的宽度,可以去掉
          },
        },
        axisLabel: {
          showMaxLabel: true,
          formatter(val) {
            return moment().isSame(moment(val), 'd') ? moment(val).format('HH:mm') : '24:00';
          },
        },
      },
      yAxis: Object.values(yAxis || {}),
      series: lastData,
    };
    return option;
  };
  render() {
    return (
      <div style={{ height: '100%', position: 'relative', width: '100%' }}>
        <ReactEcharts
          option={this.getOption()}
          style={{
            height: '100%',
          }}
        />
      </div>
    );
  }
}
Pdf_bar_column.propTypes = {
  data: PropTypes.object,
};
