import React, { Fragment, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import styles from './style.less';
import { iconUrl } from '@/pages/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { currency } from '@/pages/CentralizedControl/js/currency';
import {
  MATRIX_FAN_OPERATE_ENUM,
  itemSize,
  REVEAL_DATA,
  selectDeptMenuCodeModal,
  SecondPagesCodeStyleModal,
} from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import { useSetState, useSize } from 'ahooks';
import Empty from '#/components/Empty';
import ModSingel from '@/pages/CentralizedControl/components/ModSingel';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';

const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl,
});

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
  });

  useImperativeHandle(ref, () => {
    return {};
  });

  const matrixSetData = () => {
    setState({
      statusObj: currency?.statusObj[deptN] || {},
      assetObj: currency?.assetObj || {},
      deptObj: currency?.deptObj[deptN] || {},
    });
  };

  useEffect(() => {
    emitter.on('onDeptDatas', matrixSetData);
    return () => {
      emitter.off('onDeptDatas', matrixSetData);
      currency.setActiveAsset();
    };
  }, []);

  const handelDoubleTab = (obj = {}) => {
    hocModal.show(
      {
        title: ' ',
        closeIcon: ImageRes.close,
        type: '',
        ...props,
        style: SecondPagesCodeStyleModal?.asset?.style || {},
        activeTab: { ...(sideCodeModal?.asset?.sssj || {}) },
        tabs: { ...(sideCodeModal?.asset || {}) },
        activeAsset: obj,
      },
      SecondPagesCodeStyleModal[menuCode]?.Com || null,
    );
  };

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
      activeStatus: obj?.status === state.activeStatus?.status ? {} : obj,
    });
  };

  const showFun = (obj = {}) => {
    const deptObj = { ...state.deptObj };
    deptObj.line[obj?.key].isOpen = !deptObj?.line[obj?.key].isOpen;
    setState({
      deptObj,
    });
  };

  const renderHeader = () => {
    const { viewType = '', activeStatus = {}, assetObj = {}, statusObj = {} } = state;
    const showStatusObj = statusObj?.G0001?.statusObj || {};
    return (
      <div className={styles.container_header}>
        <div className={styles.container_header_left}>
          <div className={styles.chl_name}>
            <span>风机</span>({Object.keys(assetObj || {})?.length || 0})
          </div>
          <div className={styles.chl_status}>
            {Object.keys(showStatusObj)?.map(s => {
              const slide = showStatusObj[s] || {};
              return (
                <div
                  className={`
                    ${styles.chl_status_slide}
                    ${
                      activeStatus?.status
                        ? slide?.status === activeStatus?.status
                          ? styles.chl_status_activeslide
                          : styles.chl_status_noslide
                        : ''
                    }
                  `}
                  key={s}
                  onClick={() => statusChange(slide)}
                  style={{
                    background: activeStatus?.status
                      ? `${REVEAL_DATA[slide?.status]?.color || '#ffffff'}20`
                      : '',
                  }}
                >
                  <span
                    className={styles.csa_status}
                    style={{ background: REVEAL_DATA[slide?.status]?.color || '#ffffff' }}
                  />
                  <span className={styles.csa_name}>{slide?.description || ''}</span>
                  <span className={styles.csa_num}>{slide?.count || 0}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className={styles.container_header_right}>
          {TAB_ARRAY.map(t => {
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
    );
  };

  //矩阵列表渲染
  const renderTangler = s => {
    const { assetObj = {}, activeStatus = {} } = state;
    const { height, width } = itemSize(s);
    const assetList = Object.keys(assetObj || {});
    if (!assetList?.length)
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );
    if (state.viewType === MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE) {
      return assetList?.map(val => {
        const itemData = assetObj[val] || {};
        if (activeStatus?.status && itemData?.status !== activeStatus?.status) return;
        return (
          <Fragment key={val}>
            <ModSingel
              val={itemData}
              height={height}
              width={width}
              handelDoubleTab={handelDoubleTab}
              key={val}
              handelTab={handelTab}
              isShowFloat={true}
              singelShow={state.selectAsset}
            />
          </Fragment>
        );
      });
    } else {
      return Object.keys(state?.deptObj?.line || {}).map(d => {
        const lineSlide = state?.deptObj?.line[d] || {};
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
                {Object?.keys(lineSlide?.theSum || {}).map(t => {
                  const sumSlide = lineSlide?.theSum[t] || {};
                  return (
                    <div key={t} className={styles.chc_slide}>
                      {sumSlide?.name || t}:{' '}
                      <span className={styles.chc_slide_num}>
                        {sumSlide?.sum || 0}
                        {sumSlide?.unit || 'kwh'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className={styles.cll_list}>
              {lineSlide?.isOpen
                ? lineSlide?.children?.map(val => {
                    const itemData = assetObj[val] || {};
                    if (activeStatus?.status && itemData?.status !== activeStatus?.status) return;
                    return (
                      <Fragment key={val}>
                        <ModSingel
                          val={itemData}
                          height={height}
                          width={width}
                          handelDoubleTab={handelDoubleTab}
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

  return (
    <div className={styles.container}>
      {renderHeader()}
      <div className={styles.container_list} ref={boxRef}>
        {size?.height ? renderTangler(size) : null}
      </div>
    </div>
  );
});

export default MatrixPage;
