import React, { useEffect } from 'react';
import styles from './index.less';
import { useSetState } from 'ahooks';
import { iconUrl } from '@/pages/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { controlCodeHocModal, columns, eventIdModal } from './helper';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import QueueAnim from 'rc-queue-anim';
import hocModal from '@/components/ModalHoc';
import emitter from '#/utils/events';
import { ImageRes } from '@/assets/img/control';
import { ThemeContext } from '@/pages/CentralizedControl/helper';
import { statistical } from '@/utils/statistical';

const MyIcons = createFromIconfontCN({ scriptUrl: iconUrl });

/**
 * defaultClick bool 是否选中
 * defaultOpen bool 是否展开
 * disableOp bool 是否可点击
 *
 * @param props
 * @returns {JSX.Element}
 * @constructor
 */
const ControlSlide = (props = {}) => {
  const { data, controlBoothObj = {} } = props;

  const slideChangeName = (obj = {}, code) => {
    if (obj?.disableOp) return;
    let dataObj = { ...obj };

    if ((!dataObj?.leftIcon && !dataObj?.deptMenuTreeBodyList?.length) || code === 2)
      dataObj.defaultClick = !dataObj?.defaultClick;
    if (code === 1) dataObj.defaultOpen = !dataObj?.defaultOpen;
    props?.changeData && props?.changeData(dataObj, code);
  };

  const countChange = (obj = {}) => {
    const Comps = controlCodeHocModal[obj?.businessKey]?.Comps || null,
      parentEventType = eventIdModal.eventType[obj?.parentId],
      eventType = eventIdModal.eventType[obj?.id];

    if (Comps) {
      hocModal.show(
        {
          title: obj?.name || '风机',
          closeIcon: ImageRes.close,
          type: '',
          columns,
          controlActiveData: obj,
          ...(controlCodeHocModal[obj?.businessKey] || {}),
        },
        Comps,
      );
    } else if (eventType || parentEventType) {
      hocModal.show(
        {
          title: '事件',
          closeIcon: ImageRes.close,
          controlActiveData: obj,
          eventSelectData: {
            assetNum: '',
            assetType: parentEventType ? obj?.businessKey : 'all',
            eventState: 'notEliminated',
            eventType: eventType || parentEventType,
          },
          apiParams: {
            eventState: 'notEliminated',
            eventType: eventType || parentEventType,
            assetType: parentEventType ? obj?.businessKey : 'all',
            deptNum: Object.keys(props?.selectDeptObj || {})[0] || '',
            modularCode: 'CommonJobTrackingTwoPagesEvent',
          },
          ...controlCodeHocModal.EventEn,
        },
        controlCodeHocModal.EventEn.children.Comps,
      );
    }
  };

  return (
    <div className={styles.ccs}>
      {data?.map(d => {
        const slide = controlBoothObj[d?.id] || {};
        return (
          <div
            className={`${styles.ccs_slide} ${slide?.parentId === -1 ? styles.ccs_line : ''}`}
            key={slide?.id}
          >
            <div
              className={`
              ${styles.ccs_slide_title}
              ${slide?.parentId === -1 ? styles.ccs_slide_bigtitle : ''}
              ${!slide.deptMenuTreeBodyList?.length ? styles.ccs_slide_padtitle : ''}
            `}
              style={{
                color: slide?.defaultClick ? slide?.clickColor : slide?.defaultColor || '',
              }}
            >
              <div className={styles.cst_left}>
                <div
                  style={{
                    cursor: slide.disableOp ? 'initial' : 'pointer',
                  }}
                  onClick={() => slideChangeName(slide, 2)}
                >
                  {slide?.leftIcon ? (
                    <MyIcons style={{ fontSize: 14, marginRight: 10 }} type={slide?.leftIcon} />
                  ) : null}
                  {!slide?.leftIcon && !slide?.deptMenuTreeBodyList?.length ? (
                    <span
                      className={`${styles.circle} ${slide?.disableOp ? styles.select : ''}`}
                      style={{
                        background: slide?.defaultClick ? slide?.clickColor : '',
                        borderColor: slide?.defaultClick ? slide?.clickColor : slide?.defaultColor,
                      }}
                    />
                  ) : null}
                  <span className={styles.cst_left_name}>{slide?.name || ''}</span>
                </div>
                {slide?.rightIcon ? (
                  <MyIcons
                    onClick={() => slideChangeName(slide, 1)}
                    style={{ fontSize: 14, marginLeft: 10, cursor: 'pointer' }}
                    type={slide?.rightIcon}
                  />
                ) : null}
              </div>
              {slide?.defaultValue ? (
                <div className={styles.cst_right} onClick={() => countChange(slide)}>
                  {controlBoothObj[slide?.id]?.count || 0}
                </div>
              ) : null}
            </div>
            {slide?.deptMenuTreeBodyList?.length && slide?.defaultOpen ? (
              <ControlSlide {...props} data={slide?.deptMenuTreeBodyList} />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

const ControlBooth = props => {
  const contextValue = React.useContext(ThemeContext);
  const [state, setState] = useSetState({
    collapsed: false,
    controlBoothObj: currency?.controlBoothObj || {},
  });

  const getDeptDataControlBooth = () => {
    let controlBoothObj = { ...(state?.controlBoothObj || {}) };
    Object.keys(currency?.controlBoothObj || {})?.forEach(k => {
      const obj = currency?.controlBoothObj[k] || {};
      controlBoothObj[k].count = obj?.count || 0;
    });
    setState({
      controlBoothObj,
    });
  };

  const reset = flag => {
    if (flag) {
      statistical('控制台', '点击', '恢复默认');
    }
    currency.setState({
      activeControlInfo: {
        ...(currency?.activeControlInfo || {}),
        status: currency?.activeControlInfo?.status || {},
      },
    });
    props?.AMapReset && props?.AMapReset(true);
    // 地图整体重新渲染一遍
    setState({
      controlBoothObj: currency?.controlBoothObj || {},
    });
  };

  useEffect(() => {
    emitter.on('onDeptDatas', getDeptDataControlBooth);
    return () => {
      emitter.off('onDeptDatas', getDeptDataControlBooth);
    };
  }, []);

  const collapsedClick = () => {
    setState({
      collapsed: !state.collapsed,
    });
  };

  const changeData = (obj = {}, code) => {
    const controlBoothObj = { ...(state.controlBoothObj || {}) };

    if (JSON.stringify(obj) === JSON.stringify(controlBoothObj[obj?.id])) return;
    if (code === 2) {
      if (!obj?.defaultClick) {
        currency.setActiveControlInfo({
          key: 'assetShowCode',
          value: '',
          unitName: '',
        });
      } else {
        if (!obj?.leftIcon && !obj?.deptMenuTreeBodyList?.length)
          controlBoothObj[obj?.parentId].defaultClick = true;
        currency.setActiveControlInfo({
          key: 'assetShowCode',
          value: obj?.businessKey || '',
          unitName: obj?.unitName || '',
        });
      }
      Object.values(controlBoothObj || {})?.forEach(c => {
        if (obj?.deptMenuTreeBodyList?.length && c?.parentId === obj?.id)
          controlBoothObj[c?.id] = currency?.controlBoothObj[c?.id] || {};
        // if (!obj?.leftIcon && !obj?.deptMenuTreeBodyList?.length)
        //   currency.setActiveControlInfo({
        //     key: 'assetShowCode',
        //     value: obj?.businessKey || '',
        //     unitName: obj?.unitName || '',
        //   });
        if (
          !obj?.deptMenuTreeBodyList?.length &&
          obj?.checkOp === 'single' &&
          c?.parentId === obj?.parentId
        )
          controlBoothObj[c?.id].defaultClick = false;
      });
    }
    controlBoothObj[obj?.id] = { ...obj };
    props?.AMapReset && props?.AMapReset(true);
    setState({
      controlBoothObj,
    });
    // currency.setState({ controlBoothObj: controlBoothObj });
  };

  return (
    <div className={styles.container}>
      <QueueAnim duration={300} type="scale">
        {state.collapsed ? (
          <div
            key="controlBtn"
            className={styles.container_collapsed}
            onClick={() => collapsedClick()}
          >
            {state?.controlBoothObj?.fault?.count ? (
              <div key="fault" className={styles.fault} />
            ) : null}
          </div>
        ) : (
          <div key="control-box-show" className={styles.container_control}>
            <div className={styles.container_control_title}>
              <span>控制台</span>
              <div className={styles.icon} onClick={() => collapsedClick()} />
            </div>
            <div className={styles.container_control_scroll}>
              {currency?.controlBoothData?.length ? (
                <ControlSlide
                  data={currency?.controlBoothData}
                  controlBoothObj={state.controlBoothObj || {}}
                  changeData={changeData}
                  {...contextValue}
                />
              ) : (
                <SpinLoading />
              )}
              <div className={styles.control_item_box} onClick={() => reset(true)}>
                <div className={styles.line} />
                <div className={styles.reset_title}>
                  <i className={styles.resetIcon} />
                  恢复默认
                </div>
              </div>
            </div>
          </div>
        )}
      </QueueAnim>
    </div>
  );
};

export default ControlBooth;
