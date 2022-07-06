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

  /**
   *
   * @param obj
   * @param code 总共分为两类：一：是否选中；二：是否收起展开
   */
  const slideChangeName = (obj = {}, code) => {
    if (obj?.disableOp) return;
    let dataObj = { ...obj };

    if (code === 2) dataObj.defaultClick = !dataObj?.defaultClick;
    if (code === 1) dataObj.defaultOpen = !dataObj?.defaultOpen;
    props?.changeData && props?.changeData(dataObj, code);
  };

  const countChange = (obj = {}) => {
    const Comps = controlCodeHocModal[`${obj?.groupCode}${obj?.label}`]?.Comps || null,
      assetType = eventIdModal.assetType[obj?.label],
      workType = eventIdModal.workType[obj?.label];

    if (obj?.groupCode === 'event' && obj?.label !== 'limitRun') {
      hocModal.show(
        {
          title: '事件',
          closeIcon: ImageRes.close,
          controlActiveData: obj,
          eventSelectData: {
            assetNum: '',
            thirdClass: assetType ? assetType : 'all',
            eliminateStatus: 'notEliminated',
            workType: workType ? workType : currency.controlBoothObj[obj?.parentId]?.label,
          },
          apiParams: {
            eventState: 'notEliminated',
            eventType: workType ? workType : currency.controlBoothObj[obj?.parentId]?.label,
            assetType: assetType ? assetType : 'all',
            deptNum: Object.keys(props?.selectDeptObj || {})[0] || '',
            modularCode: 'CommonJobTrackingTwoPagesEvent',
          },
          ...controlCodeHocModal.EventEn,
        },
        controlCodeHocModal.EventEn.children.Comps,
      );
    } else if (Comps) {
      hocModal.show(
        {
          title: obj?.name || '风机',
          closeIcon: ImageRes.close,
          type: '',
          columns,
          controlActiveData: obj,
          ...(controlCodeHocModal[`${obj?.groupCode}${obj?.label}`] || {}),
        },
        Comps,
      );
    }
  };

  return (
    <div className={styles.ccs}>
      {data?.map((d) => {
        const slide = controlBoothObj[d?.id] || {};
        return (
          <div
            className={`${styles.ccs_slide} ${slide?.parentId === -1 ? styles.ccs_line : ''}`}
            key={d?.id}
          >
            <div
              className={`
              ${styles.ccs_slide_title}
              ${slide?.parentId === -1 ? styles.ccs_slide_bigtitle : ''}
              ${
                !slide.deptMenuTreeBodyList?.length && !slide?.leftIcon
                  ? styles.ccs_slide_padtitle
                  : ''
              }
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
                    style={{
                      fontSize: 12,
                      marginLeft: 10,
                      cursor: 'pointer',
                      transform: `rotate(${!slide.defaultOpen ? '180deg' : 0})`,
                    }}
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

const ControlBooth = (props) => {
  const contextValue = React.useContext(ThemeContext);
  const [state, setState] = useSetState({
    collapsed: false,
    controlBoothObj: { ...(currency?.controlBoothObj || {}) },
  });

  const getDeptDataControlBooth = () => {
    if (_.isEqual(currency?.controlBoothObj, state?.controlBoothObj)) return;
    setState({
      controlBoothObj: { ...(currency?.controlBoothObj || {}) },
    });
  };

  useEffect(() => {
    setState({
      controlBoothObj: { ...(currency?.controlBoothObj || {}) },
    });
  }, [props?.reset]);

  const reset = (flag) => {
    if (flag) {
      statistical('控制台', '点击', '恢复默认');
    }
    currency.setState({
      activeControlInfo: {
        ...(currency?.defaultActiveControlInfo || {}),
        status: currency?.activeControlInfo?.manageStatus || {},
      },
    });
    props?.AMapReset && props?.AMapReset();
    // 地图整体重新渲染一遍
    setState({
      controlBoothObj: { ...(currency?.controlBoothObj || {}) },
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
    const {
      label = '',
      unitName = '',
      checkOp = '',
      parentId,
      leftIcon = '',
      deptMenuTreeBodyList = [],
      defaultValue,
      id,
      groupCode,
    } = obj;
    let controlBoothObj = JSON.parse(JSON.stringify(state.controlBoothObj || {}));

    if (code === 2) {
      // 设置选中的
      if (currency?.activeControlInfo[id]) {
        currency.setActiveControlInfo({ key: id }, true);
      } else {
        if (checkOp === 'single') {
          Object.values(currency?.activeControlInfo || {})?.forEach((a) => {
            if (a?.parentId === parentId) currency.setActiveControlInfo({ key: a?.key }, true);
          });
        }
        currency.setActiveControlInfo({
          key: id,
          value: label,
          unitName,
          parentId,
          leftIcon,
          defaultValue,
          deptMenuTreeBodyList,
          groupCode,
        });
      }
      // 选中的父级跟随子集的状态
      if (!leftIcon && !deptMenuTreeBodyList?.length) {
        controlBoothObj[parentId].defaultClick = true;
        currency.setActiveControlInfo({
          key: controlBoothObj[parentId]?.id || '',
          value: controlBoothObj[parentId]?.label || '',
          unitName: controlBoothObj[parentId]?.unitName || '',
          parentId: controlBoothObj[parentId]?.parentId || '',
          leftIcon: controlBoothObj[parentId]?.leftIcon || '',
          defaultValue: controlBoothObj[parentId]?.defaultValue,
          deptMenuTreeBodyList: controlBoothObj[parentId]?.deptMenuTreeBodyList || [],
          groupCode: controlBoothObj[parentId]?.groupCode || '',
        });
      }
      Object.values(controlBoothObj || {})?.forEach((c) => {
        if (deptMenuTreeBodyList?.length && c?.parentId === obj?.id) {
          // 点击的有子集的时候，恢复子集的默认值
          if (obj?.defaultClick) {
            controlBoothObj[c?.id] = currency?.controlBoothObj[c?.id] || {};
            currency.setActiveControlInfo({
              key: c?.id || 0,
              value: c?.label || '',
              unitName: c?.unitName || '',
              parentId: c?.parentId || 0,
              leftIcon: c?.leftIcon || '',
              defaultValue: c?.defaultValue || 0,
              deptMenuTreeBodyList: c?.deptMenuTreeBodyList || [],
              groupCode: c?.groupCode || '',
            });
          } else {
            controlBoothObj[c?.id].defaultClick = false;
            currency.setActiveControlInfo({ key: c?.id }, true);
          }
        } else if (
          !deptMenuTreeBodyList?.length &&
          checkOp === 'single' &&
          c?.parentId === parentId
        )
          controlBoothObj[c?.id].defaultClick = false;
      });
    }
    controlBoothObj[obj?.id] = { ...obj };
    props?.AMapReset && props?.AMapReset();
    setState({
      controlBoothObj,
    });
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

export default React.memo(ControlBooth, (prevProps, nextProps) => {
  return _.isEqual(nextProps.reset, prevProps.reset);
});
