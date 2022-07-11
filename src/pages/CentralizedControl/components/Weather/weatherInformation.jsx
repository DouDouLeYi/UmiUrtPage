import React, { useEffect, useState, Fragment, memo } from 'react';
import { HttpCode } from '#/utils/contacts';
import WeatherIcon from '#/components/WeatherIcon';
import { useInterval } from 'ahooks';
import { getBackstageWeather } from '@/services/weather';
import styles from './style.less';
import PropTypes from 'prop-types';

function Weatherinformation({ stationInf = null, weatherInfo = null }) {
  const [weatherData, setWeatherData] = useState(null);
  const [interval, setInterval] = useState(603000);

  const getData = async (nums = []) => {
    const res = await getBackstageWeather({ nums }); //天气信息请求
    // const warningData = await getWarning({ location, key })//警告信息请求
    if (res && res.statusCode === HttpCode.SUCCESS) {
      setWeatherData(res.weatherInfoList[0]?.now || null);
    }
  };

  useEffect(() => {
    if (weatherInfo) {
      setWeatherData(weatherInfo);
    } else {
      getData(stationInf?.deptNum ? [stationInf?.deptNum] : []);
    }
    return () => {
      setInterval(null);
    };
  }, []);

  useInterval(
    () => {
      getData(stationInf?.deptNum ? [stationInf?.deptNum] : []);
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
          <WeatherIcon style={{ fontSize: '16px' }} id={weatherData.cond_code} />
          <span className={styles.cond_txt}>{weatherData.cond_txt}</span>
          <span>{weatherData.tmp}°C</span>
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
