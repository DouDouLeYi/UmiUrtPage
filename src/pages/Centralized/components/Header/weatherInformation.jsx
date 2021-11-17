import React, { useEffect, useState, Fragment, memo } from 'react';
import weatherIcon from './weather/data';
import { useInterval } from 'ahooks';
import { getWeather } from '@/services/centralized';
import styles from './style.less';
import PropTypes from 'prop-types';

function Weatherinformation({ stationInf = null, weatherInfo = null }) {
  const [weatherData, setWeatherData] = useState(null);
  const [interval, setInterval] = useState(600000);

  const getData = async (location, key) => {
    const res = await getWeather({ location, key }); //天气信息请求
    // const warningData = await getWarning({ location, key })//警告信息请求
    if (res && res.code === '200') {
      setWeatherData(res.now);
    }
  };

  useEffect(() => {
    if (weatherInfo) {
      setWeatherData(weatherInfo);
    } else {
      getData(`${stationInf.longitude},${stationInf.latitude}`, 'd9984d12beff4c03b81e5e425d65e782');
    }
    return () => {
      setInterval(null);
    };
  }, []);

  useInterval(
    () => {
      getData(`${stationInf.longitude},${stationInf.latitude}`, 'd9984d12beff4c03b81e5e425d65e782');
    },
    interval,
    { immediate: false },
  );

  return (
    <Fragment>
      <div className={styles.weather_box}>
        {/* {information.type ? <img className={styles.warning_img} src={ImageRes.warning} /> : null}
        <div className={styles.warning_text}>{information.content}</div> */}
      </div>
      {weatherData !== null ? (
        <div className={styles.weather_wrap}>
          <img src={weatherIcon[`Icon${weatherData.icon}`]} />
          <p>{weatherData.text}</p>
          <span>{weatherData.temp}°C</span>
          {/* <img src={ImageRes.more_right} /> */}
        </div>
      ) : null}
    </Fragment>
  );
}

Weatherinformation.propTypes = {
  stationInf: PropTypes.object,
};
export default memo(Weatherinformation);
