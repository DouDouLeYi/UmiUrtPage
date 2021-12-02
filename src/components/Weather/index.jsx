import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useSetState } from 'ahooks';
import { Button } from 'antd';
import { HttpCode } from '#/utils/contacts';
import { RightOutlined } from '#/utils/antdIcons';
import { getBackstageWeather } from '@/services/weather';
import weatherIcons from '../../Centralized/components/Header/weather/data';
import styles from './index.less';

let Interval = null;

function Weather({ nums = [], minutes = 10 }) {
  const [state, setState] = useSetState({
    weatherData: null,
    isError: false,
    isLoading: false,
  });

  useEffect(() => {
    Interval = setInterval(() => {
      getData();
    }, minutes * 60 * 1000 + 3000);
    return () => {
      clearTimeout(Interval);
    };
  }, []);

  useEffect(() => {
    getData();
  }, [nums]);

  async function getData() {
    if (!nums.length) return;
    let weatherData = null;
    let isError = false;
    let isLoading = true;
    setState({
      isLoading,
    });
    const res = await getBackstageWeather({
      nums,
    }).catch(() => {
      setState({
        isError: true,
        isLoading: false,
      });
    }); //天气信息请求
    if (res && res.statusCode === HttpCode.SUCCESS) {
      weatherData = res.weatherInfoList[0].now || null;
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
    const {
      cond_code = '',
      cond_txt = '',
      tmp = '',
      wind_dir = '',
      wind_spd = '',
    } = state.weatherData;
    const imgIcon = weatherIcons?.[`Icon${cond_code}`];
    const weatherStyle = imgIcon ? { backgroundImage: `url(${imgIcon})` } : {};
    return (
      <div className={styles.weatherWrap} style={{ ...weatherStyle }}>
        <div>
          <span>{cond_txt}</span>&ensp;
          <span className={styles.din}>{tmp}</span>°C
        </div>
        <div className={styles.splitLine} />
        <div>
          <span>{wind_dir}</span>&ensp;
          <span className={styles.din}>{parseInt(Math.floor(wind_spd / 3.6))}m/s</span>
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
  nums: PropTypes.array,
  minutes: PropTypes.number,
};

export default Weather;
