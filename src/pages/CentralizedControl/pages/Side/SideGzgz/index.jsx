import React, { forwardRef, useEffect } from 'react';
import styles from './index.less';
import { useSetState } from 'ahooks';
import { getAssetWorkTracking } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { Empty } from 'antd';
import { ImageRes } from '@/assets/img/control';
import { isTRDate } from '#/utils/attribute';
import moment from 'moment';

const EVENT_TYPE_ENUM = [
  {
    code: 'fault',
    name: '故障',
  },
  {
    code: 'alert',
    name: '告警',
  },
  {
    code: 'defect',
    name: '缺陷',
  },
  {
    code: 'workTicket',
    name: '工作票',
  },
];
const SideCzgz = forwardRef((props) => {
  const [state, setState] = useSetState({
    spinLoading: true,
    errMessage: '',
    activeEventType: EVENT_TYPE_ENUM[0]?.code,
    dataObj: {},
    headerDataObj: {},
  });

  const onInit = async (eventType = '') => {
    const activeAsset = props?.activeAsset || currency?.activeAsset || {};
    const params = {
      assetNum: activeAsset?.assetNum || '',
      assetType: activeAsset?.thirdClass || '',
      current: 1,
      eventState: 'notEliminated',
      eventType: eventType || state.activeEventType,
      modularCode: props?.apiParams?.modularCode || 'CommonJobTracking',
      size: 1000,
    };
    let res = await getAssetWorkTracking(params);

    if (res?.statusCode === HttpCode.SUCCESS) {
      let dataObj = {},
        headerDataObj = {};
      res?.data?.forEach((d) => {
        dataObj[d?.id] = { ...d };
      });
      res?.headers?.forEach((d) => {
        if (d?.type === 'workType') {
          headerDataObj[d?.code] = { ...d };
        }
      });
      setState({
        spinLoading: false,
        dataObj,
        headerDataObj,
      });
    } else {
      setState({
        spinLoading: false,
        errMessage: res?.message || '请求接口失败',
      });
    }
  };

  useEffect(() => {
    onInit();
  }, []);

  const eventTypeChange = (obj = {}) => {
    setState({
      activeEventType: obj?.code || '',
      spinLoading: true,
    });
    onInit(obj?.code || '');
  };

  const renderList = () => {
    if (state.spinLoading) return <SpinLoading />;
    if (!Object.keys(state.dataObj)?.length)
      return (
        <Empty description="暂无数据" image={ImageRes.work_empty} style={{ marginTop: '20%' }} />
      );
    return (
      <div className={styles.container_list}>
        {Object.values(state.dataObj || {})?.map((d) => {
          if (d?.workType !== state.activeEventType) return;
          return (
            <div key={d?.id} className={styles.container_list_slide}>
              <div className={styles.cls_top}>
                <div>{d?.content || ''}</div>
                {/*<div className={styles[GRADE_ENUM[alertType].style]}>*/}
                {/*  {GRADE_ENUM[alertType].text}*/}
                {/*</div>*/}
              </div>
              <div className={styles.lastItem}>
                {isTRDate(Number(d?.createTime))
                  ? moment(Number(d?.createTime)).format('YYYY.MM.DD HH:mm:ss')
                  : '-'}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.container_header}>
        {EVENT_TYPE_ENUM.map((e) => {
          return (
            <div
              className={`${styles.container_header_slide} ${
                e?.code === state.activeEventType ? styles.container_header_activeSlide : ''
              }`}
              key={e?.code}
              onClick={() => eventTypeChange(e)}
            >
              {e?.name || ''}({state.headerDataObj[e?.code]?.count || 0})
            </div>
          );
        })}
      </div>
      {renderList()}
    </div>
  );
});
export default SideCzgz;
