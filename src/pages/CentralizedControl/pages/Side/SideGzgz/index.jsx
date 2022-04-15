import React, { forwardRef, useEffect } from 'react';
import styles from './index.less';
import { useSetState } from 'ahooks';
import { getAssetWorkTracking } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import EventFlow from '@/pages/CentralizedControl/pages/SecondaryPage/EventFlow';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { Empty } from 'antd';
import { ImageRes } from '@/assets/img/control';
import { isTRDate } from '#/utils/attribute';
import moment from 'moment';
import {
  eventSecondSelectCodeModal,
  STATIC_CODE,
} from '@/pages/CentralizedControl/pages/SecondaryPage/EventFlow/helper';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { SecondPagesCodeStyleModal } from '@/pages/CentralizedControl/helper';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';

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
let eventProps = {
  equipmentType: 'EventEn',
  value: '事件',
  SheBei: 'all',
  dicUrl: '/common-monitor/common/jobTracking/getAssetWorkTracking',
  eventSelectData: {
    assetNum: '',
    thirdClass: '',
    eliminateStatus: '',
    workType: 'fault',
  },
  apiParams: {
    eventState: '',
    eventType: 'fault',
    assetType: '',
    assetNum: '',
    modularCode: 'CommonJobTrackingTwo',
  },
  displaySelectList: [
    eventSecondSelectCodeModal.status,
    eventSecondSelectCodeModal.type,
    eventSecondSelectCodeModal.time,
  ],
};
const SideCzgzCom = (props) => {
  const [state, setState] = useSetState({
    spinLoading: true,
    errMessage: '',
    activeEventType: EVENT_TYPE_ENUM[0]?.code,
    dataObj: {},
    headerDataObj: {},
    isChoice: true,
    activeAsset: currency?.activeAsset || props?.activeAsset || {},
    eventProps,
  });

  const onInit = async (eventType = '') => {
    setState({
      spinLoading: true,
    });
    const { activeAsset } = state;
    eventProps.apiParams.assetType = activeAsset?.thirdClass || '';
    eventProps.eventSelectData.assetType = activeAsset?.thirdClass || '';
    eventProps.apiParams.assetNum = activeAsset?.assetNum || '';
    eventProps.eventSelectData.assetNum = activeAsset?.assetNum || '';
    eventProps.eventSelectData.eliminateStatus =
      props?.eventSelectData?.eliminateStatus || 'notEliminated';
    eventProps.apiParams.eventState = props?.eventSelectData?.eliminateStatus || 'notEliminated';

    setState({
      eventProps,
    });
    if (props?.apiParams?.modularCode !== 'CommonJobTracking') return;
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
        isChoice: false,
      });
    } else {
      setState({
        spinLoading: false,
        isChoice: false,
        errMessage: res?.message || '请求接口失败',
      });
    }
  };

  const gzgzGetData = () => {
    let dataObj = {},
      headerObj = {};
    Object.values(currency?.eventObj || {})?.forEach((e) => {
      const { workType = '', assetNum = '', id = '' } = e;
      if (assetNum === state.activeAsset?.assetNum) {
        dataObj[id] = { ...e };
        if (headerObj[workType]) headerObj[workType].count += 1;
        else headerObj[workType] = { count: 1 };
      }
    });

    setState({
      dataObj,
      headerDataObj: headerObj,
      activeAsset: currency?.activeAsset || props?.activeAsset || {},
    });
  };

  useEffect(() => {
    onInit();
  }, [state.activeAsset?.assetNum]);

  useEffect(() => {
    onInit();
    emitter.on('onDeptDatas', gzgzGetData);
    return () => {
      emitter.off('onDeptDatas', gzgzGetData);
    };
  }, []);

  const eventTypeChange = (obj = {}) => {
    if (state.isChoice) return;
    setState({
      activeEventType: obj?.code || '',
      spinLoading: true,
      isChoice: true,
    });
    onInit(obj?.code || '');
  };

  const openEventSecond = () => {
    let hisEventProps = JSON.parse(JSON.stringify(eventProps));
    hisEventProps.eventSelectData.eliminateStatus = STATIC_CODE.STATIC_ELIMINATE;
    hisEventProps.apiParams.eventState = STATIC_CODE.STATIC_ELIMINATE;
    hocModal.show(
      {
        title: '',
        closeIcon: ImageRes.close,
        controlActiveData: {},
        ...hisEventProps,
        style: SecondPagesCodeStyleModal.StationMonitor?.style || {},
        activeTab: { ...sideCodeModal.asset.gzgz },
        tabs: { ...(sideCodeModal.asset || {}) },
        activeAsset: currency?.activeAsset || {},
      },
      SecondPagesCodeStyleModal[props.menuCode]?.Com || null,
    );
  };

  const renderList = () => {
    if (state.spinLoading) return <SpinLoading />;
    if (!Object.keys(state.dataObj)?.length)
      return (
        <Empty
          description="暂无数据"
          image={ImageRes.work_empty}
          imageStyle={{ height: '80px', marginTop: '5%' }}
        />
      );
    return (
      <div className={styles.container_list}>
        {Object.values(state.dataObj || {})?.map((d) => {
          if (d?.workType !== state.activeEventType) return;
          return (
            <div key={d?.id} className={styles.container_list_slide}>
              <div className={styles.cls_top}>
                <div>{d?.description || ''}</div>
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

  if (props?.apiParams?.modularCode !== 'CommonJobTracking')
    return <EventFlow {...eventProps} {...props} />;
  return (
    <div className={styles.container}>
      <div className={styles.container_header}>
        {EVENT_TYPE_ENUM.map((e) => {
          return (
            <div
              className={`
                ${styles.container_header_slide}
                ${e?.code === state.activeEventType ? styles.container_header_activeSlide : ''}
                ${state.isChoice ? styles.container_header_noSlide : ''}
              `}
              key={e?.code}
              onClick={() => eventTypeChange(e)}
            >
              {e?.name || ''}({state.headerDataObj[e?.code]?.count || 0})
            </div>
          );
        })}
      </div>
      <div className={styles.container_inner}>
        {renderList()}
        <div className={styles.container_inner_his} onClick={() => openEventSecond()}>
          查看历史记录
        </div>
      </div>
    </div>
  );
};

const SideCzgz = forwardRef((props = {}) => {
  return TRContextBase(SideCzgzCom, { ...props });
});
export default SideCzgz;
