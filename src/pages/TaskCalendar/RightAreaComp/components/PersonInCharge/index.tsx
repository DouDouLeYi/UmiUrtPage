import React, { useState, useEffect } from 'react';
import { Spin, Skeleton } from 'antd';
import ReactDOM from 'react-dom';
import DetailChart from '../DetailChart';
import { Avatar } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { CloseOutlined } from '#/utils/antdIcons';
import TRDefault from '#/components/TRTheme/TRDefault';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { getPersonInChargeApi } from '../../../service';
import type { cardType } from '../../TaskCard/helper';
import { serverUrl } from '@/utils/utils';
import _ from 'lodash';
import styles from '../../TaskCard/index.less';
import moment from 'moment';
const PersonInCharge: React.FC<cardType> = ({ clickInfo, setClickInfo }) => {
  const [echartData, setEchartData] = useState<Record<string, any[]>>({});
  const [userInfo, setUserInfo] = useState<{
    regionName: string;
    position: string;
    phoneNum: string;
    lastLoginCity: string;
    lastLoginTime: string;
    avatar: string;
  }>();
  const [loading, setLoading] = useState<boolean>(false);
  const [errMsg, setErrMsg] = useState<string>();
  useEffect(() => {
    getPersonInCharge();
  }, [clickInfo]);

  const getPersonInCharge = async () => {
    ReactDOM.unstable_batchedUpdates(() => {
      setLoading(true);
      setEchartData({});
      setErrMsg(undefined);
    });
    const res = await getPersonInChargeApi({ userId: clickInfo.row.operatorId });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setUserInfo(res?.data?.userInfo ?? {});
      const data = _.groupBy(res?.data?.echartsData ?? [], (o) => o.taskType);
      setEchartData(data ?? []);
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
      return <TRDefault message={'暂无数据'} type="sm" />;
    }
    return <DetailChart echartData={echartData} formatterType={'farmName'} showPerson={false} />;
  };
  return (
    <>
      <div className={styles.otherInfo_header}>
        {loading ? (
          <Skeleton avatar paragraph={{ rows: 0 }} />
        ) : (
          <div className={styles.fuzeren_title}>
            <img
              width={28}
              height={28}
              style={{ borderRadius: '50%' }}
              src={`${serverUrl}/annex//annex/downLoadFile/${
                userInfo?.avatar ? userInfo?.avatar : `5f16b1ff5aa98f0001c92333`
              }`}
            />
            <div style={{ fontSize: '0.18rem', marginLeft: '15px' }}>{clickInfo?.title}</div>
            {userInfo?.regionName ? (
              <div className={styles.title_region}>
                {userInfo?.regionName?.split(',').map((item, index) => (
                  <span key={item} className={index > 0 && styles.title_region_one}>
                    {item || ''}
                  </span>
                ))}
              </div>
            ) : (
              ''
            )}
            {userInfo?.position ? (
              <div className={styles.title_word}>{userInfo?.position || ''}</div>
            ) : (
              ''
            )}
            {userInfo?.phoneNum ? <div className={styles.title_tel}>{userInfo?.phoneNum}</div> : ''}
            <div className={styles.last_login}>
              上次登陆：{userInfo?.lastLoginCity || '--'}{' '}
              {userInfo?.lastLoginTime &&
                moment(userInfo?.lastLoginTime).format('YYYY/MM/DD HH:mm')}
            </div>
          </div>
        )}
        <CloseOutlined
          style={{ color: '#A7A8A9', cursor: 'pointer', fontSize: '16px' }}
          onClick={() => setClickInfo(null)}
        />
      </div>
      <div className={styles.fuzeren_fuhe}>近30天工作负荷</div>
      {renderContent()}
    </>
  );
};

export default PersonInCharge;
