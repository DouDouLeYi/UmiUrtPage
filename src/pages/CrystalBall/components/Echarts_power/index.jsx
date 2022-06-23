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
    let lastData = loadCure?.curvelist?.map((val) => {
      let data = {};
      val?.curveNodeDataList?.map((bal) => {
        let nameStr = isTRDate(Number(bal.title))
          ? moment(Number(bal.title)).format(TIME_FORMAT)
          : bal.title;
        if (!data[nameStr]) {
          data[nameStr] = { name: nameStr, value: [nameStr, bal.value] };
        }
      });
      return {
        name: val.name,
        type: 'line',
        showSymbol: false,
        data: Object.values(data || {}),
        color: val?.curveStyle?.color,
        yAxisIndex: val?.curveStyle?.yAxisIndex,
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

    loadCure?.nowNodeList?.forEach((n) => {
      if (!yAxis[n?.unitName]) {
        yAxis[n?.unitName] = {
          type: 'value',
          boundaryGap: false,
          name: n?.unitName || '',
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
      xAxis: {
        type: 'time',
        nameGap: 10,
        boundaryGap: false,
        min: moment().startOf('day').format(formatVal),
        max: moment().add(1, 'days').startOf('day').format(formatVal),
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
      yAxis: Object.values(yAxis || {})?.length
        ? Object.values(yAxis || {})
        : [
            {
              type: 'value',
              show: false,
            },
            {
              type: 'value',
              show: false,
            },
          ],
      series: lastData,
    };
    return option;
  };
  render() {
    return (
      <div style={{ height: '100%', position: 'relative', width: '100%' }}>
        <ReactEcharts
          option={this.getOption()}
          notMerge={true}
          lazyUpdate={true}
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
