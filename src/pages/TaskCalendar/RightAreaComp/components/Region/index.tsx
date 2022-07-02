import React, { useState } from 'react';
import { useDeepCompareEffect } from 'ahooks';
import { Spin } from 'antd';
import { CloseOutlined } from '#/utils/antdIcons';
import DetailChart from '../DetailChart';
import ReactDOM from 'react-dom';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import TRDefault from '#/components/TRTheme/TRDefault';
import { getRegionTaskApi } from '../../../service';
import type { cardType } from '../../TaskCard/helper';
import _ from 'lodash';
import styles from '../../TaskCard/index.less';

const Region: React.FC<cardType> = ({ clickInfo, setClickInfo }) => {
  const [echartData, setEchartData] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [errMsg, setErrMsg] = useState<string>();

  useDeepCompareEffect(() => {
    getRegionTask();
  }, [clickInfo.row]);

  const getRegionTask = async () => {
    ReactDOM.unstable_batchedUpdates(() => {
      setLoading(true);
      setEchartData({});
      setErrMsg(undefined);
    });
    const res = await getRegionTaskApi({ regionId: clickInfo.row.regionId });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      const data = _.groupBy(res?.data ?? [], (o) => o.taskType);
      setEchartData(data);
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
    if (_.isEmpty(echartData) && !loading) {
      return (
        <div className={styles.empty}>
          <TRDefault message={'暂无数据'} type="sm" />
        </div>
      );
    }
    return <DetailChart echartData={echartData} formatterType={'farmName'} />;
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

export default Region;
