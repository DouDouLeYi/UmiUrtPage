import React, { useEffect, useState } from 'react';
import { Spin } from 'antd';
import DetailChart from '../DetailChart';
import ReactDOM from 'react-dom';
import { CloseOutlined } from '#/utils/antdIcons';
import TRDefault from '#/components/TRTheme/TRDefault';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { getStationTaskApi } from '../../../service';
import type { cardType } from '../../TaskCard/helper';
import _ from 'lodash';
import styles from '../../TaskCard/index.less';
import moment from 'moment';
import WeatherIcon from '#/components/WeatherIcon';

const StationComp: React.FC<cardType> = ({ clickInfo, setClickInfo }) => {
  const [echartData, setEchartData] = useState<Record<string, any[]>>({});
  const [weather, setWeather] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errMsg, setErrMsg] = useState<string>();
  const [cityName, setCityName] = useState<string>('');

  useEffect(() => {
    getRegionTask();
  }, [clickInfo]);
  const getRegionTask = async () => {
    ReactDOM.unstable_batchedUpdates(() => {
      setLoading(true);
      setEchartData({});
      setErrMsg(undefined);
    });
    const res = await getStationTaskApi({ farmId: clickInfo.row.farmId });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      const data = _.groupBy(res?.data ?? [], (o) => o.taskType);
      setEchartData(data);
      setWeather(res?.weatherList ?? []);
      setCityName(res?.cityName ?? '');
    } else {
      setErrMsg(res?.message || '请求失败');
    }
  };
  const renderContent = () => {
    if (loading) {
      return (
        <div className={styles.otherInfo_loading}>
          <Spin />
        </div>
      );
    }
    if (errMsg) {
      return (
        <div className={styles.empty}>
          <TRDefault message={errMsg} type="error" />
        </div>
      );
    }
    if (_.isEmpty(echartData) && _.isEmpty(weather) && !loading) {
      return (
        <div className={styles.empty}>
          <TRDefault message={'暂无数据'} type="sm" />
        </div>
      );
    }
    return (
      <>
        <div className={styles.weather}>
          <div className={styles.region} style={{ visibility: cityName ? 'visible' : 'hidden' }}>
            {(cityName && cityName.split(',').join('/')) || '--'}
          </div>
          <div className={styles.right_area}>
            {weather.map((item) => (
              <div key={item.time} className={styles.right_area_item}>
                <div style={{ color: '#959799', fontSize: '0.14rem' }}>
                  {item?.time && moment(item?.time).format('MM/DD')}
                </div>
                <WeatherIcon id={item?.icon || ''} style={{ fontSize: '0.2rem' }} />
                <div className={styles.temp}>
                  {item?.tempMin}&#8451;/{item?.tempMax}&#8451;
                </div>
              </div>
            ))}
          </div>
        </div>
        <DetailChart echartData={echartData} formatterType={'regionName'} />
      </>
    );
  };
  return (
    <>
      <div className={styles.otherInfo_header}>
        <div className={styles.title}>{clickInfo?.title}</div>
        <CloseOutlined
          style={{ color: '#A7A8A9', cursor: 'pointer', fontSize: '16px' }}
          onClick={() => setClickInfo(null)}
        />
      </div>
      {renderContent()}
    </>
  );
};

export default StationComp;
