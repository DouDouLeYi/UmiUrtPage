import React, { Component } from 'react';

import ReactEcharts from 'echarts-for-react';
import PropTypes from 'prop-types';

//引入样式

export default class Pdf_bar_column extends Component {
  constructor() {
    super();
    this.state = {};
  }
  componentDidMount() {}
  getOption = () => {
    let { timeHourList, powerList, radiationList } = this.props.data;
    let option = {
      grid: {
        containLabel: true,
        top: 143,
        left: 20,
        bottom: 18,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        nameGap: 10,
        data: timeHourList ? timeHourList : [],
        axisLine: {
          lineStyle: {
            color: '#888E95',
            width: 1, //这里是坐标轴的宽度,可以去掉
          },
        },
        axisLabel: {
          interval: 1000000,
          showMinLabel: true,
          showMaxLabel: true,
          margin: 12,
        },
      },
      yAxis: [
        {
          type: 'value',
          // // minInterval: 50,
          axisTick: false,
          axisLine: {
            show: false,
          },
          nameTextStyle: {
            color: '#737373',
            fontSize: 12,
            padding: [0, 0, 40, -5],
          },
          axisLabel: {
            show: true,
            margin: 20,
            textStyle: {
              color: '#888E95',
              fontSize: '12',
              align: 'center',
            },
            // showMinLabel: true,
            // showMaxLabel: true,
          },
          // max : Math.max.apply(null,powerList),
          min: 0,
          splitNumber: 3,
        },
        {
          type: 'value',
          axisTick: false,
          // name: '辐照度(W/m²)',
          // max: 2,
          // min: 0,
          // splitNumber: 2,
          axisLine: {
            show: false,
          },
          nameTextStyle: {
            color: '#737373',
            fontSize: 12,
            // padding:10
            padding: [0, 30, 40, 0],
          },
          axisLabel: {
            show: true,
            textStyle: {
              color: '#888E95',
              fontSize: '12',
              // textAlign:'left'
            },
          },
        },
      ],
      series: [
        {
          data: powerList ? powerList : [],
          type: 'line',
          // smooth: true,
          symbolSize: 0,

          color: '#28B28B',
          lineStyle: {
            normal: {
              width: 1,
            },
          },
        },

        {
          data: radiationList ? radiationList : [],
          type: 'line',
          // smooth: true,
          yAxisIndex: 1,
          symbolSize: 0,
          color: '#ED9733',
        },
      ],
    };
    return option;
  };
  render() {
    // let nowPower = powerList[powerList.length-1]
    // let nowLight = radiationList[radiationList.length-1]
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
