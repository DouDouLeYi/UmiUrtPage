import React, {
  Fragment,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
  useState,
} from 'react';
import styles from './style.less';
import { iconUrl } from '@/pages/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { currency } from '@/pages/CentralizedControl/js/currency';
import {
  MATRIX_FAN_OPERATE_ENUM,
  itemSize,
  REVEAL_DATA,
  selectDeptMenuCodeModal,
  MARKER_LABEL_ICON,
} from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import { useInterval, useSetState, useSize } from 'ahooks';
import Empty from '#/components/Empty';
import ModSingel from '@/pages/CentralizedControl/components/ModSingel';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { controlCodeHocModal } from '@/pages/CentralizedControl/pages/MicroPage/ControlBooth/helper';
import AnimateC from '@/components/Animate';
import _ from 'lodash';
import QueueAnim from 'rc-queue-anim';

const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl,
});

let timer = null;
const CarouselC = (props) => {
  const [autoplaySpeed] = useState(props.autoplaySpeed || 1000 * 3);
  const [modSingelSize, setModSingelSize] = useState(null);
  const [list, setList] = useState(null);
  const [_index_, setIndx] = useState(0);
  const carousel = useRef(null);

  const setAutoplay = async (play = false) => {
    if (play) {
      timer = setTimeout(() => {
        carousel?.current?.autoPlay();
      }, 1000);
    } else {
      await carousel?.current?.innerSlider?.pause('paused');
    }
  };

  useEffect(async () => {
    const modSingelSize1 = itemSize(props.size, true);
    setModSingelSize(modSingelSize1);
    let wNum = Math.floor(props.size.width / modSingelSize1.width),
      hNum = Math.floor((props.size.height - 44) / modSingelSize1.height) + 1;
    let num = wNum * hNum,
      filterRectangleList = Object.values(props?.assetObj || {})?.filter(
        (a) => a?.thirdClass === 'G0001',
      ),
      list1 = {};
    await _.map(filterRectangleList, (_t, _i) => {
      let pageKey = Math.floor(_i / num);
      list1[pageKey] = [].concat(list1[pageKey] || [], [_t]);
    });
    list1 = await _.map(list1, (_t) => {
      return _.chunk([..._t], wNum);
    });
    setList(list1);
    await setAutoplay(true);
    return () => {
      clearTimeout(timer);
      timer = null;
    };
  }, []);

  useInterval(() => {
    if (_index_ >= list?.length - 1) {
      setIndx(0);
    } else {
      let ind = _index_;
      ind += 1;
      setIndx(ind);
    }
  }, autoplaySpeed);

  const renderLiseSlide = (dom) => {
    return (
      <div key={_index_} className={`${styles.carousel_slide}`}>
        {dom}
      </div>
    );
  };

  const renderPageSlide = (slist = [], isCarousel) => {
    return slist.map((val, index) => {
      return (
        <div className={`${styles.csw_slide}`} key={index}>
          {val.map((_t, _i) => {
            return (
              <Fragment key={`re${_i}`}>
                <ModSingel
                  val={_t || {}}
                  isCarousel={isCarousel}
                  height={modSingelSize.height}
                  width={modSingelSize.width}
                  key={val}
                />
              </Fragment>
            );
          })}
        </div>
      );
    });
  };

  const renderQueueAnim = (slist = []) => {
    let isCarousel = false;
    return (
      <div
        className={`${styles.carousel_slide_wrap} ${
          isCarousel ? styles.carousel_slide_otherwrap : ''
        }`}
      >
        <QueueAnim
          className={`${styles.animate_wrap}`}
          type={['left', 'right']}
          ease={['easeOutQuart', 'easeInOutQuart']}
        >
          {renderPageSlide(slist, isCarousel).map((_t, _i) => (
            <div key={_i}>{_t}</div>
          ))}
        </QueueAnim>
      </div>
    );
  };

  const emptyDom = () => {
    return (
      <Empty isBorder={false} isLight={true} icon={ImageRes.work_empty} description="暂无数据" />
    );
  };

  const renderCarouselDOM = () => {
    if (list) {
      let domList = renderQueueAnim(list[_index_]);
      return renderLiseSlide(domList);
    }
    return emptyDom();
  };

  return <div className={styles.carousel}>{renderCarouselDOM()}</div>;
};

const MatrixPage = forwardRef((props = {}, ref) => {
  const { selectDeptObj = {}, menuCode = '' } = props;
  let deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
    ? 'all'
    : Object.keys(selectDeptObj)[0] || '';
  const TAB_ARRAY = [
    { type: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE, icon: 'iconFrame' },
    { type: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_LINE, icon: 'iconGroup1639' },
  ];
  const boxRef = useRef(null);
  const size = useSize(boxRef);
  const [state, setState] = useSetState({
    viewType: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE,
    selectAsset: '',
    activeStatus: {},
    statusObj: currency?.statusObj[deptN] || {},
    assetObj: currency?.assetObj || {},
    deptObj: currency?.deptObj[deptN] || {},
    eventStatus: {},
    activeEventObj: {},
    isShowAnimate: true,
  });

  useImperativeHandle(ref, () => {
    return {};
  });

  const initEventCount = () => {
    let eventStatus = {};
    Object.values(currency?.eventObj || {})?.forEach((e) => {
      if (e?.thirdClass !== 'G0001') return;
      if (eventStatus[e?.workType]) {
        eventStatus[e?.workType].count += 1;
      } else {
        eventStatus[e?.workType] = { count: 1, code: e?.workType };
      }
    });
    setState({
      eventStatus,
    });
  };

  useEffect(() => {
    if (size?.width)
      onSetAnimate({ activeStatus: state.activeStatus, activeEventObj: state.activeEventObj });
  }, [size]);

  const matrixSetData = () => {
    initEventCount();
    let newAssetObj = {};
    if (!state.activeEventObj?.key) {
      newAssetObj = _.cloneDeep(currency?.assetObj || {});
    } else {
      Object.keys(currency?.assetObj || {})?.forEach((a) => {
        if (currency?.assetObj[a]?.eventObj[state.activeEventObj?.key]?.length) {
          newAssetObj[a] = { ...(currency?.assetObj[a] || {}) };
        }
      });
    }

    setState({
      statusObj: currency?.statusObj[deptN] || {},
      assetObj: newAssetObj,
      deptObj: currency?.deptObj[deptN] || {},
    });
  };

  useEffect(() => {
    initEventCount();
    emitter.on('onDeptDatas', matrixSetData);
    return () => {
      emitter.off('onDeptDatas', matrixSetData);
      currency.setActiveAsset();
    };
  }, []);

  const handelTab = (obj = {}) => {
    setState({
      selectAsset: currency?.activeAsset?.assetNum === obj?.assetNum ? '' : obj?.assetNum,
    });
    currency.setActiveAsset(obj);
  };

  const onChangeLine = (obj = {}) => {
    setState({
      viewType: obj?.type,
    });
  };

  const statusChange = (obj = {}) => {
    if (!obj?.count) return;
    setState({
      activeStatus: obj?.manageStatus === state.activeStatus?.manageStatus ? {} : obj,
      assetObj: { ...(currency?.assetObj || {}) },
      activeEventObj: {},
    });
  };

  const showFun = (obj = {}) => {
    const deptObj = { ...state.deptObj };
    deptObj.line[obj?.key].isOpen = !deptObj?.line[obj?.key].isOpen;
    setState({
      deptObj,
    });
  };

  const handleNum = (obj = {}) => {
    if (obj?.key === 'limitRun') return;
    //  谈事件二级页
    hocModal.show(
      {
        title: '事件',
        closeIcon: ImageRes.close,
        controlActiveData: obj,
        eventSelectData: {
          assetNum: '',
          thirdClass: 'all',
          eliminateStatus: 'notEliminated',
          workType: obj?.key || 'all',
        },
        apiParams: {
          eventState: 'notEliminated',
          eventType: obj?.key || 'all',
          assetType: 'all',
          deptNum: Object.keys(props?.selectDeptObj || {})[0] || '',
          modularCode: 'CommonJobTrackingTwoPagesEvent',
        },
        ...controlCodeHocModal.EventEn,
      },
      controlCodeHocModal.EventEn.children.Comps,
    );
  };

  const onEventChange = (obj = {}) => {
    let assetObj = {},
      isActiveEvent = obj?.key === state.activeEventObj?.key;
    if (isActiveEvent) {
      assetObj = _.cloneDeep(currency?.assetObj || {});
    } else {
      Object.values(currency.assetObj)?.forEach((val) => {
        if (val?.eventObj[obj?.key]) {
          assetObj[val?.assetNum] = { ...val };
        }
      });
    }
    boxRef.current.assetObj = _.cloneDeep(assetObj);
    setState({
      assetObj,
      activeStatus: {},
      activeEventObj: isActiveEvent ? {} : { ...obj },
    });
  };

  const onSetAnimate = (obj) => {
    const { height, width } = itemSize(size);
    let wNum = Math.floor(size.width / width),
      hNum = Math.floor((size.height - 44) / height) + 1;
    let num = wNum * hNum,
      activeLeng = 0;
    if (obj?.activeStatus?.manageStatus) {
      activeLeng = Object.values(state?.assetObj || {})?.filter(
        (a) => a?.manageStatus === obj?.activeStatus?.manageStatus,
      )?.length;
    } else if (obj?.activeEventObj?.key) {
      activeLeng = Object.values(state?.assetObj || {})?.filter(
        (a) => a?.eventObj[obj?.activeEventObj?.key],
      )?.length;
    } else {
      activeLeng = Object.values(state?.assetObj || {})?.length || 0;
    }
    setState({
      isShowAnimate: activeLeng > num,
    });
  };

  const renderHeader = () => {
    const {
      viewType = '',
      activeStatus = {},
      assetObj = {},
      statusObj = {},
      eventStatus = {},
    } = state;
    const showStatusObj = statusObj?.G0001?.statusObj || {};

    return (
      <div className={styles.container_header}>
        <div className={styles.container_header_left}>
          <div className={styles.chl_name}>
            <span>风机</span>(
            {Object.values(assetObj || {})?.filter((a) => a?.thirdClass === 'G0001')?.length || 0})
          </div>
          <div className={styles.chl_status}>
            {Object.keys(showStatusObj)?.map((s) => {
              const slide = showStatusObj[s] || {};
              return (
                <div
                  className={`
                    ${styles.chl_status_slide}
                    ${
                      activeStatus?.manageStatus
                        ? slide?.manageStatus === activeStatus?.manageStatus
                          ? styles.chl_status_activeslide
                          : styles.chl_status_noslide
                        : ''
                    }
                  `}
                  key={s}
                  onClick={() => statusChange(slide)}
                  style={{
                    background: activeStatus?.manageStatus
                      ? `${REVEAL_DATA[slide?.manageStatus]?.color || '#ffffff'}20`
                      : '',
                  }}
                >
                  <span
                    className={styles.csa_status}
                    style={{ background: REVEAL_DATA[slide?.manageStatus]?.color || '#ffffff' }}
                  />
                  <span className={styles.csa_name}>{slide?.description || ''}</span>
                  <span className={styles.csa_num}>{slide?.count || 0}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className={styles.container_header_right}>
          <div className={styles.chr_rightevent}>
            {Object.keys(eventStatus)?.length ? (
              <div className={styles.draught_fan}>事件</div>
            ) : null}
            {Object.keys(MARKER_LABEL_ICON)?.map((val) => {
              const itemCell = MARKER_LABEL_ICON[val];
              // let isClick = false;
              // if (MARKER_LABEL_ICON.findIndex(v => v === selectArray[0]) >= 0) {
              //   isClick = selectArray.length ? selectArray[0] !== val : false;
              // }
              if (!eventStatus[val]?.count) return null;
              return (
                // ${isClick ? styles.disable : null}
                <div key={val} className={`${styles.reminder_wrap}`}>
                  <div
                    className={styles.reminder_wrap_left}
                    onClick={() => onEventChange(itemCell)}
                  >
                    <MyIcon
                      className={styles.menuIcon}
                      type={itemCell?.iconName}
                      style={{ color: itemCell?.color }}
                    />
                    <div className={styles.reminder_title}>{itemCell?.name || ''}</div>
                  </div>
                  <div
                    className={styles.reminder_number}
                    style={{ color: itemCell?.color }}
                    onClick={() => handleNum(itemCell)}
                  >
                    {eventStatus[val]?.count || 0}
                  </div>
                </div>
              );
            })}
          </div>
          <div className={styles.chr_righttype}>
            {TAB_ARRAY.map((t) => {
              return (
                <div
                  key={t.type}
                  className={`${styles.icon} ${viewType === t.type ? styles.selecticon : ''}`}
                  onClick={() => onChangeLine(t)}
                >
                  <MyIcon
                    style={{ color: viewType === t.type ? '#18A0FB' : '#FFFFFF', fontSize: '14px' }}
                    type={t.icon}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  //矩阵列表渲染
  const renderTangler = (s) => {
    const { assetObj = {}, activeStatus = {}, activeEventObj = {} } = state;
    const { height, width } = itemSize(s);
    const assetList = Object.values(assetObj || {})?.filter((a) => a?.thirdClass === 'G0001');
    if (!assetList?.length)
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );
    if (state.viewType === MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE) {
      return assetList?.map((itemData) => {
        if (
          (activeStatus?.manageStatus && itemData?.manageStatus !== activeStatus?.manageStatus) ||
          (activeEventObj?.key && !itemData?.eventObj[activeEventObj?.key]?.length)
        )
          return;
        return (
          <Fragment key={itemData?.assetNum}>
            <ModSingel
              val={itemData}
              height={height}
              width={width}
              key={itemData?.assetNum}
              handelTab={handelTab}
              isShowFloat={true}
              singelShow={state.selectAsset}
            />
          </Fragment>
        );
      });
    } else {
      return Object.keys(state?.deptObj?.line || {})
        ?.sort()
        ?.map((d) => {
          if (!d) return;
          const lineSlide = state?.deptObj?.line[d];
          let isChild = [];
          lineSlide?.children?.forEach((c) => {
            if (!assetObj[c]) return;
            if (
              (!activeStatus?.manageStatus && !activeEventObj?.key) ||
              assetObj[c]?.manageStatus === activeStatus?.manageStatus ||
              assetObj[c]?.eventObj[activeEventObj?.key]?.length
            ) {
              isChild.push(c);
            }
          });

          if (!lineSlide || !isChild?.length) return;
          return (
            <div className={styles.container_list_line} key={d}>
              <div className={styles.cll_header}>
                <span className={styles.cll_header_name}>
                  {lineSlide?.name || ''}
                  <span onClick={() => showFun(lineSlide)}>
                    <img
                      className={styles.chn_img}
                      src={lineSlide?.isOpen ? ImageRes.warning_sq : ImageRes.warning_zk}
                    />
                    {lineSlide?.isOpen ? '收起' : '展开'} ({lineSlide?.children?.length || 0})
                  </span>
                </span>
                <div className={styles.cll_header_count}>
                  {Object?.keys(lineSlide?.theSum || {}).map((t) => {
                    const sumSlide = lineSlide?.theSum[t] || {};
                    return (
                      <div key={t} className={styles.chc_slide}>
                        {sumSlide?.name || t}:{' '}
                        <span className={styles.chc_slide_num}>
                          {sumSlide?.average
                            ? (sumSlide?.sum / lineSlide?.children?.length).toFixed(2)
                            : (sumSlide?.sum / sumSlide?.divisor || 0).toFixed(2)}
                          {sumSlide?.unitName || ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className={styles.cll_list}>
                {lineSlide?.isOpen
                  ? lineSlide?.children?.map((val) => {
                      const itemData = assetObj[val];
                      if (!itemData) return;
                      if (
                        (activeStatus?.manageStatus &&
                          itemData?.manageStatus !== activeStatus?.manageStatus) ||
                        (activeEventObj?.key && !itemData?.eventObj[activeEventObj?.key]?.length)
                      )
                        return;
                      return (
                        <Fragment key={val}>
                          <ModSingel
                            val={itemData}
                            height={height}
                            width={width}
                            key={val}
                            handelTab={handelTab}
                            isShowFloat={true}
                            singelShow={state.selectAsset}
                          />
                        </Fragment>
                      );
                    })
                  : null}
              </div>
            </div>
          );
        });
    }
  };

  const renderAnimateCom = (cProps) => {
    return (
      <div className={styles.animacontainer}>
        {renderHeader()}
        <CarouselC size={size} assetObj={state.assetObj} {...cProps} />
      </div>
    );
  };

  return (
    <div className={styles.container}>
      {renderHeader()}
      <div className={styles.container_list} ref={boxRef}>
        {size?.height ? renderTangler(size) : null}
      </div>
      {state.isShowAnimate &&
      state.viewType === MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE ? (
        <AnimateC Com={renderAnimateCom} />
      ) : null}
    </div>
  );
});

export default MatrixPage;
