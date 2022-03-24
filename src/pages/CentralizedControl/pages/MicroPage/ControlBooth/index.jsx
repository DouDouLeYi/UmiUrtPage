import React, { useEffect } from 'react';
import styles from './index.less';
import { useSetState } from 'ahooks';
import { iconUrl } from '@/pages/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { controlCodeHocModal, columns } from './helper';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import QueueAnim from 'rc-queue-anim';
import hocModal from '@/components/ModalHoc';
import emitter from '#/utils/events';
import { ImageRes } from '@/assets/img/control';

const MyIcons = createFromIconfontCN({ scriptUrl: iconUrl });

/**
 * defaultClick bool 是否选中
 * defaultOpen bool 是否展开
 * disableOp bool 是否可点击
 * root bool 是否有子集
 *
 * @param props
 * @returns {JSX.Element}
 * @constructor
 */
const ControlSlide = (props = {}) => {
  const { data, controlBoothObj = {} } = props;

  const slideChange = (obj = {}) => {
    props?.changeData && props?.changeData(obj);
  };

  const countChange = (obj = {}) => {
    const Comps = controlCodeHocModal[obj?.businessKey]?.Comps || null;
    console.log(obj, props);
    if (Comps) {
      hocModal.show(
        {
          title: obj?.name || '风机',
          closeIcon: ImageRes.close,
          type: '',
          columns,
          controlActiveData: obj,
          eventSelectData: {
            assetNum: '',
            assetType: 'generate',
            eventState: 'notEliminated',
            eventType: 'fault',
          },
          apiParams: {
            eventState: 'notEliminated',
            eventType: 'fault',
            assetType: 'all',
            deptNum: '01002039',
            modularCode: 'CommonJobTrackingTwoPagesEvent',
          },
          ...(controlCodeHocModal[obj?.businessKey] || {}),
        },
        Comps,
      );
    }
  };

  return (
    <div className={styles.ccs}>
      {data?.map(d => {
        const slide = controlBoothObj[d?.businessKey] || {};
        return (
          <div
            className={`${styles.ccs_slide} ${slide?.parentId === -1 ? styles.ccs_line : ''}`}
            key={slide?.businessKey}
          >
            <div
              className={`
              ${styles.ccs_slide_title}
              ${slide?.parentId === -1 ? styles.ccs_slide_bigtitle : ''}
              ${slide.root ? styles.ccs_slide_padtitle : ''}
            `}
              style={{
                color: slide?.defaultColor || '',
              }}
            >
              <div
                className={styles.cst_left}
                onClick={() => slideChange(slide)}
                style={{
                  cursor: slide.disableOp ? 'pointer' : 'initial',
                }}
              >
                {slide?.leftIcon ? (
                  <MyIcons style={{ fontSize: 14, marginRight: 10 }} type={slide?.leftIcon} />
                ) : null}
                {!slide?.leftIcon && !slide?.root ? (
                  <span
                    className={`${styles.circle} ${!slide?.disableOp ? styles.select : ''}`}
                    style={{
                      background:
                        slide?.disableOp && slide?.defaultClick ? slide?.defaultColor : '',
                      borderColor: slide?.defaultColor,
                    }}
                  />
                ) : null}
                <span className={styles.cst_left_name}>{slide?.name || ''}</span>
                {slide?.rightIcon ? (
                  <MyIcons style={{ fontSize: 14, marginLeft: 10 }} type={slide?.rightIcon} />
                ) : null}
              </div>
              <div className={styles.cst_right} onClick={() => countChange(slide)}>
                {controlBoothObj[slide?.businessKey]?.count || 0}
              </div>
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

const ControlBooth = () => {
  const [state, setState] = useSetState({
    collapsed: false,
    controlBoothObj: currency?.controlBoothObj || {},
  });

  const getDeptDataControlBooth = () => {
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

  const changeData = (obj = {}) => {
    const controlBoothObj = { ...(state.controlBoothObj || {}) };
    controlBoothObj[obj?.businessKey].disableOp = true;
    if (!obj?.leftIcon && !obj?.root)
      controlBoothObj[obj?.businessKey].defaultClick = !controlBoothObj[obj?.businessKey]
        .defaultClick;
    controlBoothObj[obj?.businessKey].defaultOpen = !controlBoothObj[obj?.businessKey].defaultOpen; // TODO else
    setState({
      controlBoothObj,
    });
    currency.setState({ controlBoothObj: controlBoothObj });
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
