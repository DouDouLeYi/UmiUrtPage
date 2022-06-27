import React, { useEffect, useRef } from 'react';
import styles from './style.less';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import OverView from '@/pages/CentralizedControl/components/OverView'; //资产信息
import { SIDE_CODE_ENUM, sideCodeModal, sideModularCodeModal } from './helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import {
  DEPT_CODE_ENUM,
  SecondPagesCodeStyleModal,
  ThemeContext,
} from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import ProjectType from '@/pages/CentralizedControl/components/ProjectTypeCom';
import { useSetState } from 'ahooks';
import SideCzxx from '@/pages/CentralizedControl/pages/Side/SideCzxx';

const Side = () => {
  const contextValue = React.useContext(ThemeContext);
  const ComRef = useRef();
  let projectList = [];
  Object.values(contextValue?.selectDeptObj || {})?.forEach((s) => {
    if (!projectList?.includes(s?.projectType)) {
      projectList.push(s?.projectType || '');
    }
  });
  const [state, setState] = useSetState({
    activeDeptType: contextValue?.menuCode || '',
    activeProject:
      projectList?.length > 1
        ? { name: '风电', key: 'fd' }
        : { name: projectList[0] || '', key: projectList[0] === '风电' ? 'fd' : 'gf' },
    sideCodeModalData: { ...sideCodeModal },
    amapZoom: 0,
    initZoom: 0,
  });

  const getDeptMqttDataSide = () => {
    let _activeProject =
        projectList?.length > 1
          ? { name: '风电', key: 'fd' }
          : { name: projectList[0] || '', key: projectList[0] === '风电' ? 'fd' : 'gf' },
      _activeDeptType = currency?.activeAsset?.assetNum
        ? DEPT_CODE_ENUM.asset
        : contextValue?.menuCode || '';
    if (
      _.isEqual(state.activeDeptType, _activeDeptType) &&
      _.isEqual(state.activeProject, _activeProject)
    )
      return;
    setState({
      activeDeptType: _activeDeptType,
      activeProject: _activeProject,
    });
  };

  const getSideVisualMapData = (obj = {}) => {
    if (obj?.initZoom) {
      setState({
        initZoom: obj?.initZoom,
      });
    }
    if (obj?.zoom) {
      setState({
        amapZoom: obj?.zoom || obj?.initZoom,
      });
    }
  };

  useEffect(() => {
    const { optionPageInfo = {} } = contextValue;
    let sideCodeModalData = { ...state.sideCodeModalData };
    if (optionPageInfo?.deptViewType !== 'DeptView') {
      sideCodeModalData.StationMonitor.czxx.Com = SideCzxx;
      sideCodeModalData.StationMonitor.czxx.isActive = true;
      sideCodeModalData.StationMonitor.czxx.name = '地图缩略图';
    }
    setState({
      sideCodeModalData,
    });
  }, [contextValue?.optionPageInfo]);
  let otherObj = {};
  let tDeptType = state.activeDeptType;
  const selectList = Object.values(contextValue?.selectDeptObj ?? {});
  if (currency?.activeAsset?.assetNum) {
    tDeptType = 'asset';
    otherObj.menuCode = contextValue.menuCode;
  } else if (selectList.length === 1 && selectList[0]?.projectType === '风电') {
    tDeptType = 'StationMonitor';
    otherObj.menuCode = 'StationMonitor';
  } else {
    tDeptType = 'CenterMonitor';
    otherObj.menuCode = 'CenterMonitor';
  }

  useEffect(() => {
    emitter.on('visualMapData', getSideVisualMapData);
    emitter.on('onDeptDatas', getDeptMqttDataSide);
    return () => {
      emitter.off('visualMapData', getSideVisualMapData);
      emitter.off('onDeptDatas', getDeptMqttDataSide);
    };
  }, [state.activeDeptType]);

  useEffect(() => {
    let sideCodeModalData = { ...state.sideCodeModalData };
    sideCodeModalData.StationMonitor.czxx.Com = SideCzxx;
    sideCodeModalData.StationMonitor.czxx.isActive = true;
    sideCodeModalData.StationMonitor.czxx.name = '地图缩略图';
    setState({
      activeProject:
        projectList?.length > 1
          ? { name: '风电', key: 'fd' }
          : { name: projectList[0] || '', key: projectList[0] === '风电' ? 'fd' : 'gf' },
      sideCodeModalData,
    });
  }, [contextValue?.selectDeptObj]);

  const headerClick = (slide = {}) => {
    let obj = {};
    if (sideCodeModal[tDeptType][SIDE_CODE_ENUM.ENUM_SIDE_CZXX]) {
      obj = {
        [SIDE_CODE_ENUM.ENUM_SIDE_CZXX]: {
          ...sideCodeModal[tDeptType][SIDE_CODE_ENUM.ENUM_SIDE_CZXX],
          Com: SideCzxx,
        },
      };
    }
    hocModal.show(
      {
        title: ' ',
        closeIcon: ImageRes.close,
        type: '',
        ...contextValue,
        style: SecondPagesCodeStyleModal[tDeptType]?.style || {},
        activeTab: { ...slide, ...(slide?.key === SIDE_CODE_ENUM.ENUM_SIDE_CZXX ? obj?.czxx : {}) },
        tabs: { ...(sideCodeModal[tDeptType] || {}), ...obj },
        activeAsset: currency?.activeAsset || {},
        activeProjectType: { ...(state.activeProject || {}) },
        ...otherObj,
        eventSelectData: {
          workType: state.activeEventType,
          eliminateStatus:
            currency?.activeAsset?.thirdClass === DEPT_CODE_ENUM.G0001 ? 'notEliminated' : '0',
          thirdClass: currency?.activeAsset?.thirdClass || '',
          assetNum: currency?.activeAsset?.assetNum || '',
        },
      },
      currency?.activeAsset?.thirdClass === DEPT_CODE_ENUM.G0001
        ? SecondPagesCodeStyleModal?.StationMonitor?.Com
        : SecondPagesCodeStyleModal[contextValue.menuCode]?.Com || null,
    );
  };

  const projectChange = (obj = {}) => {
    setState({
      activeProject: obj,
    });
    ComRef?.current?.projectChange && ComRef?.current?.projectChange(obj);
  };

  const overViewChange = (obj = {}) => {
    let sideCodeModalData = { ...state.sideCodeModalData };
    if (Object.keys(obj)?.length && !obj?.isActive && state?.amapZoom > state?.initZoom) {
      sideCodeModalData.StationMonitor.czxx.Com = SideCzxx;
      sideCodeModalData.StationMonitor.czxx.isActive = true;
      sideCodeModalData.StationMonitor.czxx.name = '地图缩略图';
    } else if (obj?.isActive || state?.amapZoom > state?.initZoom) {
      sideCodeModalData.StationMonitor.czxx.Com = OverView;
      sideCodeModalData.StationMonitor.czxx.isActive = false;
      sideCodeModalData.StationMonitor.czxx.name = '场站信息';
    } else {
      sideCodeModalData.StationMonitor.czxx.Com = SideCzxx;
      sideCodeModalData.StationMonitor.czxx.isActive = true;
      sideCodeModalData.StationMonitor.czxx.name = '地图缩略图';
    }
    setState({
      sideCodeModalData,
    });
  };

  const getData = (obj = {}) => {
    setState({
      activeEventType: obj?.code || '',
    });
  };

  useEffect(() => {
    overViewChange();
  }, [state.amapZoom]);

  const renderSideHeader = (slide = {}) => {
    const { optionPageInfo = {} } = contextValue;
    const newActiveProject =
      projectList?.length > 1
        ? { name: '风电', key: 'fd' }
        : { name: projectList[0] || '', key: projectList[0] === '风电' ? 'fd' : 'gf' };
    return (
      <div className={styles.container_slide_header}>
        <div className={styles.csh_left}>
          <span>{slide?.title || ''}</span>
          {slide?.key === 'glqx' && projectList?.length > 1 ? (
            <ProjectType projectChange={projectChange} activeProject={newActiveProject} />
          ) : null}
          {slide?.isAmap &&
          tDeptType === 'StationMonitor' &&
          optionPageInfo?.deptViewType === 'DeptView' &&
          Object.keys(currency.assetObj)?.length ? (
            <div onClick={() => overViewChange(slide)} className={styles.csh_left_inner}>
              <i className={styles.cli_icon} />
              {slide?.name || '场站信息'}
            </div>
          ) : null}
        </div>
        <i className={styles.csh_icon} onClick={() => headerClick(slide)} />
      </div>
    );
  };

  const renderSideCom = (m = '') => {
    const slide = state.sideCodeModalData[tDeptType][m] || {},
      Com = slide?.Com || null;
    return (
      <div className={styles.container_slide} key={m}>
        {renderSideHeader(slide)}
        <div className={styles.container_slide_inner}>
          {Com ? (
            <Com
              apiParams={{ modularCode: sideModularCodeModal.yi[m] || '' }}
              activeProject={state.activeProject}
              {...otherObj}
              ref={ComRef}
              getData={getData}
            />
          ) : null}
        </div>
      </div>
    );
  };
  // eslint-disable-next-line no-console
  return (
    <div className={styles.container}>
      {Object.keys(state.sideCodeModalData[tDeptType] || {})?.map((m) => renderSideCom(m))}
    </div>
  );
};

export default React.memo(Side);
