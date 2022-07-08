import React, { forwardRef, useEffect, useRef } from 'react';
import styles from './index.less';
import { useSetState } from 'ahooks';
import EventFlow from '@/pages/CentralizedControl/pages/SecondaryPage/EventFlow';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { Empty } from 'antd';
import { ImageRes } from '@/assets/img/control';
import { isTRDate } from '#/utils/attribute';
import moment from 'moment';
import _ from 'lodash';
import {
  eventSecondSelectCodeModal,
  STATIC_CODE,
  menuCodeModal,
} from '@/pages/CentralizedControl/pages/SecondaryPage/EventFlow/helper';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { SecondPagesCodeStyleModal } from '@/pages/CentralizedControl/helper';
import { sideCodeModal, GRADE_ENUM } from '@/pages/CentralizedControl/pages/Side/helper';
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
    eventSecondSelectCodeModal.manageStatus,
    eventSecondSelectCodeModal.type,
    eventSecondSelectCodeModal.time,
  ],
};
const SideCzgzCom = (props) => {
  const EventFlowRef = useRef();
  let thisDataObj = {};
  const [state, setState] = useSetState({
    activeEventType: '',
    dataObj: {},
    headerDataObj: {},
    activeAsset: props?.activeAsset?.assetNum ? props?.activeAsset : currency?.activeAsset || {},
    eventProps: {},
  });

  const gzgzGetData = () => {
    let dataObj = {},
      headerObj = {};
    Object.values(currency?.eventObj || {})?.forEach((e) => {
      const { workType = '', assetNum = '', id = '' } = e;
      if (assetNum === currency?.activeAsset?.assetNum && workType !== 'limitRun') {
        dataObj[id] = { ...e };
        if (headerObj[workType]) headerObj[workType].count += 1;
        else headerObj[workType] = { count: 1 };
      }
    });
    if (_.isEqual(thisDataObj, dataObj)) return {};
    thisDataObj = dataObj;
    setState({
      dataObj,
      headerDataObj: headerObj,
      activeEventType: Object.keys(headerObj)[0] || EVENT_TYPE_ENUM[0]?.code,
      activeAsset: props?.activeAsset?.assetNum ? props?.activeAsset : currency?.activeAsset || {},
    });
    return headerObj;
  };

  const onInit = async (obj = {}) => {
    const { activeAsset } = state;
    eventProps.apiParams.assetType = activeAsset?.thirdClass || '';
    eventProps.eventSelectData.thirdClass = activeAsset?.thirdClass || '';
    eventProps.apiParams.assetNum = activeAsset?.assetNum || '';
    eventProps.eventSelectData.assetNum = activeAsset?.assetNum || '';
    eventProps.eventSelectData.eliminateStatus =
      props?.eventSelectData?.eliminateStatus || menuCodeModal[activeAsset?.thirdClass] || '0';
    eventProps.apiParams.eventState =
      props?.eventSelectData?.eliminateStatus || menuCodeModal[activeAsset?.thirdClass] || '0';

    let headerObj = gzgzGetData(),
      _activeEventType = obj?.code || Object.keys(headerObj)[0] || EVENT_TYPE_ENUM[0]?.code;
    props?.getData && props?.getData({ code: _activeEventType });
    setState({
      eventProps,
      activeEventType: _activeEventType,
    });
  };

  useEffect(async () => {
    await onInit();
    emitter.on('onDeptDatas', gzgzGetData);
    return () => {
      emitter.off('onDeptDatas', gzgzGetData);
    };
  }, []);

  const eventTypeChange = (obj = {}) => {
    onInit(obj);
  };

  const openEventSecond = (obj = {}) => {
    let hisEventProps = JSON.parse(JSON.stringify(eventProps));
    const { activeAsset = {}, activeEventType = '' } = state;
    if (obj?.id) {
      hisEventProps.eventSelectData.eliminateStatus =
        activeAsset?.thirdClass === 'G0001' ? obj?.eliminateStatus : obj?.confirmed;
      hisEventProps.apiParams.eventState =
        activeAsset?.thirdClass === 'G0001' ? obj?.eliminateStatus : obj?.confirmed;

      hisEventProps.eventSelectData.thirdClass = obj?.thirdClass;
      hisEventProps.apiParams.assetType = obj?.thirdClass;

      hisEventProps.apiParams.eventType = obj?.workType;
      hisEventProps.eventSelectData.workType = obj?.workType;
    } else {
      hisEventProps.eventSelectData.eliminateStatus =
        activeAsset?.thirdClass === 'G0001' ? STATIC_CODE.STATIC_ELIMINATE : '1';
      hisEventProps.apiParams.eventState =
        activeAsset?.thirdClass === 'G0001' ? STATIC_CODE.STATIC_ELIMINATE : '1';

      hisEventProps.eventSelectData.thirdClass = activeAsset?.thirdClass;
      hisEventProps.apiParams.assetType = activeAsset?.thirdClass;

      hisEventProps.apiParams.eventType = activeEventType;
      hisEventProps.eventSelectData.workType = activeEventType;
    }
    hocModal.show(
      {
        title: '',
        closeIcon: ImageRes.close,
        controlActiveData: {},
        ...hisEventProps,
        id: obj?.id || 0,
        style: SecondPagesCodeStyleModal.StationMonitor?.style || {},
        activeTab: { ...sideCodeModal.asset.gzgz },
        tabs: { ...(sideCodeModal.asset || {}) },
        activeAsset: currency?.activeAsset || {},
        menuCode: props.menuCode,
      },
      currency?.activeAsset?.thirdClass === 'G0001'
        ? SecondPagesCodeStyleModal?.StationMonitor?.Com
        : SecondPagesCodeStyleModal[props.menuCode]?.Com || null,
    );
  };

  const renderList = () => {
    if (!Object.values(state.dataObj)?.filter((d) => d?.workType === state.activeEventType)?.length)
      return (
        <div className={styles.container_empty}>
          <Empty
            description="暂无数据"
            image={ImageRes.work_empty}
            imageStyle={{ height: '80px', marginTop: '5%' }}
          />
        </div>
      );
    return (
      <div className={styles.container_list}>
        {Object.values(state.dataObj || {})
          ?.sort((a, b) => b?.createTime - a?.createTime)
          ?.map((d) => {
            if (d?.workType !== state.activeEventType) return;
            const tempTime = moment.duration(moment().diff(moment(d?.createTime)));
            const tempDays = tempTime.days(),
              tempHours = tempTime.hours(),
              tempMinutes = tempTime.minutes(),
              tempStr = `${tempDays ? tempDays : ''}${tempDays ? '天' : ''}${
                tempHours ? tempHours : ''
              }${tempHours ? '小时' : ''}${tempMinutes ? tempMinutes : ''}${
                tempMinutes ? '分' : ''
              }`;

            return (
              <div
                key={d?.id}
                className={styles.container_list_slide}
                onClick={() => openEventSecond(d)}
              >
                <div className={styles.cls_top}>
                  <div>{d?.description || ''}</div>
                  <div>用时:{tempStr}</div>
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

  useEffect(() => {
    EventFlowRef?.current?.setParts && EventFlowRef?.current?.setParts(props?.activeParts || {});
  }, [props?.activeParts?.partCode]);

  if (
    props?.apiParams?.modularCode !== 'CommonJobTracking' &&
    state.eventProps?.eventSelectData?.assetNum
  )
    return <EventFlow ref={EventFlowRef} {...state.eventProps} {...props} />;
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
