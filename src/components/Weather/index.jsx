import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useSetState } from 'ahooks';
import { Button } from 'antd';
import { RightOutlined } from '#/utils/antdIcons';
import { getWeather } from '@/services/weather';
import weatherIcons from '../../Centralized/components/Header/weather/data';
import styles from './index.less';

let Interval = null;

function Weather({ location = '', minutes = 5 }) {
  const [state, setState] = useSetState({
    weatherData: null,
    isError: false,
    isLoading: false,
    // weatherKey: 'd9984d12beff4c03b81e5e425d65e782',
  });

  useEffect(() => {
    Interval = setInterval(() => {
      getData();
    }, minutes * 60 * 1000);
    return () => {
      clearTimeout(Interval);
    };
  }, []);

  useEffect(() => {
    getData();
  }, [location]);

  async function getData() {
    if (!location.length) return;
    let weatherData = null;
    let isError = false;
    let isLoading = true;
    setState({
      isLoading,
    });
    const res = await getWeather({
      location,
      // key: state.weatherKey,
    }).catch(() => {
      setState({
        isError: true,
        isLoading: false,
      });
    }); //天气信息请求
    if (res?.code === '200') {
      weatherData = res?.now || null;
      isError = false;
    } else {
      isError = true;
    }
    isLoading = false;
    setState({
      weatherData,
      isError,
      isLoading,
    });
  }

  const _renderData = () => {
    if (!state.weatherData) return null;
    const { icon = '', text = '', temp = '', windDir = '', windSpeed = '' } = state.weatherData;
    const imgIcon = weatherIcons?.[`Icon${icon}`];
    const weatherStyle = imgIcon ? { backgroundImage: `url(${imgIcon})` } : {};
    return (
      <div className={styles.weatherWrap} style={{ ...weatherStyle }}>
        <div>
          <span>{text}</span>&ensp;
          <span className={styles.din}>{temp}</span>°C
        </div>
        <div className={styles.splitLine} />
        <div>
          <span>{windDir}</span>&ensp;
          <span className={styles.din}>{parseInt(Math.floor(windSpeed / 3.6))}m/s</span>
          <RightOutlined className={styles.arrowRight} />
        </div>
      </div>
    );
  };
  const _renderError = () => (
    <Button type="link" isLoading={state.isLoading} onClick={() => getData()}>
      重新获取天气
    </Button>
  );

  if (state.isError) return _renderError();
  if (!state.isLoading) return _renderData();
  return null;
}

Weather.propTypes = {
  location: PropTypes.string,
  minutes: PropTypes.number,
};

export default Weather;
