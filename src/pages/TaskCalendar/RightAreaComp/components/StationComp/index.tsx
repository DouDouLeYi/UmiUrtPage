import React, { useEffect, useState } from 'react';
import { Spin, Empty } from 'antd';
import DetailChart from '../DetailChart';
import { CloseOutlined } from '#/utils/antdIcons';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { getStationTaskApi } from '../../../service';
import type { cardType } from '../../TaskCard/helper';
import styles from '../../TaskCard/index.less';

const StationComp: React.FC<cardType> = ({ clickInfo, setClickInfo }) => {
  const [echartData, setEchartData] = useState<Record<string, any[]>>({});
  // const [weather, setWeather] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errMsg, setErrMsg] = useState<string>();

  useEffect(() => {
    getRegionTask();
  }, [clickInfo]);
  const getRegionTask = async () => {
    setLoading(true);
    const res = await getStationTaskApi({ farmId: clickInfo.row.farmId });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setEchartData(res?.data?.echartsData ?? {});
      // setWeather(res?.data?.weather ?? []);
    } else {
      setErrMsg(res?.message || '请求失败');
    }
    setLoading(false);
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
          <Empty description={errMsg} />
        </div>
      );
    }
    return (
      <>
        <div className={styles.weather}>
          <div className={styles.region}>北京</div>
          {/* <div className={styles.right_area}>
            {weather.map((item) => (
              <div key={item.date}>
                <div style={{ color: '#959799' }}>{item.date}</div>
              </div>
            ))}
          </div> */}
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
