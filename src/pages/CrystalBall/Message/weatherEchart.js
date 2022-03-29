import React, { Component } from 'react';
import styles from './index.less';
import * as echarts from 'echarts';
import { onGOption } from './helper';
import PropTypes from 'prop-types';
export default class WeatherEchart extends Component {
  componentDidMount() {
    this._myChart = echarts.init(this.weather_echart);
    if (this.props.weatherData.nowTime) {
      let { sunrise, sunset } = this.props.weatherData.weatherData;
      let { nowTime } = this.props.weatherData;

      this._myChart.setOption(
        onGOption(
          sunrise ? sunrise : '5:00',
          sunset ? sunset : '19:00',
          nowTime ? nowTime : '12:00',
        ),
      );
    }
  }

  componentDidUpdate() {
    let { sunrise, sunset } = this.props.weatherData.weatherData;
    let { nowTime } = this.props.weatherData;
    this._myChart.setOption(
      onGOption(sunrise ? sunrise : '5:00', sunset ? sunset : '19:00', nowTime ? nowTime : '12:00'),
    );
  }

  render() {
    return <div ref={(cur) => (this.weather_echart = cur)} className={styles.weather_echarts} />;
  }
}

WeatherEchart.propTypes = {
  weatherData: PropTypes.object,
};
