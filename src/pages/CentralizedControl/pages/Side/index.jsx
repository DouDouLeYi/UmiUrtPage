import React, { useEffect, useState } from 'react';
import styles from './style.less';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { sideCodeModal, sideModularCodeModal } from './helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { DEPT_CODE_ENUM, SecondPagesCodeStyleModal } from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';

const Side = props => {
  const [state, setState] = useState({
    menuCode: props?.menuCode || '',
  });

  const getDeptMqttDataSide = () => {
    if (currency?.activeAsset?.assetNum) {
      setState({
        menuCode: DEPT_CODE_ENUM.asset,
      });
    } else {
      setState({
        menuCode: props?.menuCode || '',
      });
    }
  };

  useEffect(() => {
    emitter.on('onDeptDatas', () => getDeptMqttDataSide());
    return () => {
      emitter.off('onDeptDatas', () => getDeptMqttDataSide());
    };
  }, []);

  const headerClick = (slide = {}) => {
    hocModal.show(
      {
        title: ' ',
        closeIcon: ImageRes.close,
        type: '',
        ...props,
        style: SecondPagesCodeStyleModal[state.menuCode]?.style || {},
        activeTab: { ...slide },
        tabs: { ...(sideCodeModal[state.menuCode] || {}) },
      },
      SecondPagesCodeStyleModal[props.menuCode]?.Com || null,
    );
  };

  const renderSideHeader = (slide = {}) => {
    return (
      <div className={styles.container_slide_header}>
        <span>{slide?.title || ''}</span>
        <i className={styles.csh_icon} onClick={() => headerClick(slide)} />
      </div>
    );
  };

  const renderSideCom = (m = '') => {
    const slide = sideCodeModal[state.menuCode][m] || {},
      Com = slide?.Com || null;

    return (
      <div className={styles.container_slide} key={m}>
        {renderSideHeader(slide)}
        <div className={styles.container_slide_inner}>
          {Com ? <Com apiParams={{ modularCode: sideModularCodeModal.yi[m] || '' }} /> : null}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      {Object.keys(sideCodeModal[state.menuCode])?.map(m => renderSideCom(m))}
    </div>
  );
};

export default React.memo(Side);
