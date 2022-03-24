import React, { useEffect } from 'react';
import styles from './style.less';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { sideCodeModal, sideModularCodeModal } from './helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { DEPT_CODE_ENUM, SecondPagesCodeStyleModal } from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import ProjectType from '@/pages/CentralizedControl/components/ProjectTypeCom';
import { useSetState } from 'ahooks';

const Side = props => {
  const [state, setState] = useSetState({
    menuCode: props?.menuCode || '',
    activeProject:
      Object.keys(currency?.statusObj?.all || {})?.length > 1 && currency?.statusObj?.all?.G0001
        ? { name: '风电', key: 'fd' }
        : {},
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

  const projectChange = (obj = {}) => {
    setState({
      activeProject: obj,
    });
  };

  const renderSideHeader = (slide = {}) => {
    return (
      <div className={styles.container_slide_header}>
        <div className={styles.csh_left}>
          <span>{slide?.title || ''}</span>
          {slide?.key === 'glqx' && Object.keys(state.activeProject)?.length ? (
            <ProjectType projectChange={projectChange} activeProject={state.activeProject} />
          ) : null}
        </div>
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
          {Com ? (
            <Com
              apiParams={{ modularCode: sideModularCodeModal.yi[m] || '' }}
              activeProject={state.activeProject}
            />
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      {Object.keys(sideCodeModal[state.menuCode] || {})?.map(m => renderSideCom(m))}
    </div>
  );
};

export default React.memo(Side);
