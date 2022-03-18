import React, { Fragment, useEffect, useRef } from 'react';
import styles from './style.less';
import { iconUrl } from '@/pages/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { MATRIX_FAN_OPERATE_ENUM, itemSize } from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import { useSetState, useSize } from 'ahooks';
import Empty from '#/components/Empty';

import ModSingel from '@/pages/Centralized/FanMatrix/components/modSingel';
// import MartBody from '@/pages/Centralized/FanMatrix/components/MartBody';
// import emitter from '#/utils/events';

const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl,
});

const Matrix = () => {
  const TAB_ARRAY = [
    { type: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE, icon: 'iconFrame' },
    { type: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_LINE, icon: 'iconGroup1639' },
  ];
  const boxRef = useRef(null);
  const size = useSize(boxRef);
  const [state, setState] = useSetState({
    viewType: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE,
    selectAsset: '',
  });

  useEffect(() => {
    return () => {
      currency.setActiveAsset();
    };
  }, []);

  const handelDoubleTab = () => {};

  const handelTab = (obj = {}) => {
    currency.setActiveAsset(obj);
    setState({
      selectAsset: obj?.assetNum || '',
    });
  };

  const onChangeLine = (obj = {}) => {
    setState({
      viewType: obj?.type,
    });
  };

  const renderHeader = () => {
    const { viewType = '' } = state;
    return (
      <div className={styles.container_header}>
        <div className={styles.container_header_left}>
          <div className={styles.chl_name}>
            <span>风机</span>({Object.keys(currency?.assetObj || {})?.length || 0})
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
    const { height, width } = itemSize(s);
    const assetList = Object.keys(currency?.assetObj || {});

    if (state.viewType === MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE) {
      if (!assetList?.length)
        return (
          <Empty
            isLight={true}
            isBorder={false}
            icon={ImageRes.work_empty}
            description="暂无数据"
          />
        );
      return assetList?.map((val, index) => {
        const itemData = currency?.assetObj[val] || {};
        return (
          <Fragment key={index}>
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
      return (
        <div>1</div>
        // <MartBody
        //   arr={draught?.filterLineList}
        //   showFun={showFun}
        //   showEnum={showEnum}
        //   handelDoubleTab={handelDoubleTab}
        //   height={itemSize(size).height}
        //   width={itemSize(size).width}
        //   handelTab={handelTab}
        //   singelShow={store.selectAsset}
        //   isSelect={store.isSelect}
        // />
      );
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
};

export default Matrix;
