import React, { useRef, forwardRef, useImperativeHandle, useEffect } from 'react';
import _ from 'lodash';
import styles from './index.less';
import QueueAnim from 'rc-queue-anim';
import { connect } from 'dva';
import { Tooltip } from 'antd';
import { useSetState } from 'ahooks';
import { ImageRes } from '@/assets/img/control/index';
import { ENUM_OPERATE_VIEW } from '@/pages/helper';
import hocModal from '@/components/ModalHoc';
import SearchPage from '@/components/SearchPage/newIndex';
import { currency } from '@/pages/CentralizedControl/js/currency';

const SwitchDept = forwardRef((props, ref) => {
  const {
    deptOptionTabs,
    optionPageInfo,
    deptList,
    showPageDeptObj,
    selectDeptObj,
    isChoice,
    upDataPage,
    handleTabView,
  } = props;
  const [state, setState] = useSetState({
    isShowTabs: false,
    selectDept: { ...(showPageDeptObj || {}) },

    renderFilterList: [],
    projectData: {},
    classificationData: {},
    classification: {},
    classificationPreselectedType: {},
    // allProject: { deptNum: deptNum !== 'all' ? '' : 'all', isActive: deptNum === 'all' },
    projectListNum: 0,
    allDataObj: {},
    activeProjectType: {},
  });
  const headerRef = useRef();

  // TODO
  const openSearch = () => {
    if (!isChoice) return;
    // 搜索弹框
    hocModal.show(
      {
        title: '',
        fanSlide: {},
        type: '',
        _eventSelectData: {},
        _otherParams: { deptNum: '' },
        _props: {},
        ...(props || {}),
        closeModal: (obj = {}) => {
          const {
            renderFilterList = [],
            projectData = {},
            classificationData = {},
            classification = {},
            classificationPreselectedType = {},
            allProject = {},
            projectListNum,
            activeProjectType = {},
            allDataObj = {},
          } = obj;
          let deptInfo = { ...(state.selectDept || {}) };

          if (checkType === 'all') {
            if (allProject?.deptNum === 'all') {
              deptInfo = { ...(allProject || {}) };
            } else {
              deptInfo.deptName = '';
              deptInfo.deptNum = [];
              deptInfo.label = [];
              if (Object.keys(classificationData)?.length || Object.keys(projectData)?.length > 1) {
                deptInfo.disPlay = 'all';
              } else {
                deptInfo.disPlay = '';
              }
              _.forEach(Object.keys(classificationData || {}), _c => {
                deptInfo.deptName += `${deptInfo.deptName?.length ? '+' : ''}${classificationData[
                  _c
                ]?.val || ''}`;
              });
              _.forEach(Object.keys(projectData || {}), _c => {
                const slide = projectData[_c];
                deptInfo.deptName += `${deptInfo.deptName?.length ? '+' : ''}${slide?.val ||
                  slide?.deptName ||
                  ''}`;
                deptInfo.deptNum.push(slide?.code || slide?.deptNum || '');
                deptInfo.label.push(slide?.code || slide?.deptNum || '');
              });
            }
            if (!Object.keys(projectData)?.length) {
              deptInfo.label = [...(renderFilterList || {})];
              deptInfo.deptNum = [...(renderFilterList || {})];
            }
            let _deptList = [];
            if (deptInfo?.deptNum === 'all' && deptList?.length === allDeptList?.length) {
              _deptList = [].concat([{ ...(deptInfo || {}) }], deptList);
            } else if (!deptInfo?.disPlay) {
              _deptList = [].concat(
                [deptAll],
                deptList.filter(_d => _d?.deptNum === deptInfo?.deptNum[0]),
              );
            } else {
              _deptList = [].concat(
                [
                  {
                    ...(deptInfo || {}),
                    deptNum: deptInfo?.disPlay === 'all' ? 'all' : deptInfo?.deptNum[0] || '',
                  },
                ],
                deptList.filter(_d => _d?.deptNum !== 'all'),
              );
            }
            upDataPage(deptInfo, _deptList);
          } else {
            const _deptInfo = Object.values(projectData)[0];
            let _deptAll = { ...deptAll, disPlay: '' };
            if (state.selectDept?.deptNum !== _deptInfo?.code) {
              deptInfo = {
                ...(_deptInfo || {}),
                deptNum: [_deptInfo?.code || ''],
                label: [_deptInfo?.code || ''],
                deptName: _deptInfo?.val || '',
                fullName: _deptInfo?.val || '',
                disPlay: '',
              };
              setState({
                activeProjectType,
              });
            }
            if (isReset && !Object.keys(projectData)?.length) {
              _deptAll.deptNum = 'all';
              _deptAll.label = 'all';
              deptInfo = { ..._deptAll };
            }
            upDataPage(
              isReset && !Object.keys(projectData)?.length ? _deptAll : deptInfo,
              deptList,
            );
          }
          setState({
            selectDept: deptInfo,
            renderFilterList,
            projectData,
            classificationData,
            classification,
            classificationPreselectedType,
            allProject,
            allDataObj,
            projectListNum,
          });
          hocModal.dismiss();
        },
        checkType: checkType || 'all',
        renderFilterList: state.renderFilterList,
        projectData: state.projectData,
        classificationData: state.classificationData,
        classification: state.classification,
        classificationPreselectedType: state.classificationPreselectedType,
        allProject: state.allProject,
        projectListNum: state.projectListNum || deptList?.length,
        allDataObj: state.allDataObj,
        activeProjectType: state.activeProjectType,
        isReset,
        requestAddress: {
          data: '/energystorage/historyData/item/show',
          type: '/energystorage/historyData/dept/type',
          his: '/energystorage/alert/getHistoryRecord',
          del: '/energystorage/alert/deleteHistoryRecord',
          sea: '/energystorage/alert/insertHistoryRecord',
        },
      },
      SearchPage,
    );
  };

  const _onInit = async () => {
    setState({
      isShowTabs: false,
    });
    let projectData = {},
      classificationPreselectedType = { xiangmu: {}, projectType: {}, shengfen: {}, kehu: {} };

    _.forEach(Object.values(selectDeptObj), _c => {
      projectData[_c?.deptNum] = { ...(_c || {}) };
      classificationPreselectedType.xiangmu[_c?.deptNum] = { ...(_c || {}) };
    });

    setState({
      projectData,
      classificationPreselectedType,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      _onInit,
    };
  });

  useEffect(() => {
    _onInit();
  }, []);

  // 收起展开tabs
  const handleSwitchTabs = () => {
    if (!isChoice) return;
    setState({
      isShowTabs: !state.isShowTabs,
    });
  };

  // 切换视图
  const changeTabsView = (obj = {}) => {
    if (obj.deptViewType !== optionPageInfo?.deptViewType) {
      handleTabView(obj, true);
      currency.setActiveAsset();
      handleSwitchTabs();
    }
  };

  // 场站视图内容tabs
  const renderSwitchTab = () => {
    const { isShowTabs } = state;
    return (
      <QueueAnim className={styles.header_QueueAnim} type={['top', 'top']} duration={200}>
        {isShowTabs ? (
          <div className={styles.header_dept_tabs} key="switchDept">
            {_.map(deptOptionTabs || [], item => {
              const { deptViewType = '', deptViewName = '' } = item;
              const isDeptView = optionPageInfo?.deptViewType === deptViewType;
              return (
                <div
                  className={styles.hdt_slide}
                  onClick={() => changeTabsView(item)}
                  key={deptViewType || ''}
                >
                  <img
                    alt=""
                    src={ENUM_OPERATE_VIEW[deptViewType]?.url || ''}
                    className={`${styles.hdt_slide_img} ${isDeptView ? styles.hdt_active_img : ''}`}
                  />
                  <span className={styles.hdt_slide_name}>{deptViewName || ''}</span>
                  {isDeptView ? (
                    <div className={styles.hdt_active_imgWrap}>
                      <i className={styles.hsi_icon} />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </QueueAnim>
    );
  };

  // 场站切换
  const renderStation = () => {
    return (
      <div
        className={`${styles.hl_deptSearch} ${!isChoice ? styles.hl_nodeptSearch : ''}`}
        onClick={openSearch}
      >
        <div className={styles.hl_deptSearch_name}>{state?.selectDept?.deptName || ''}</div>
        <img src={ImageRes.energy_search} className={styles.hl_deptSearch_img} />
      </div>
    );
  };

  return (
    <div className={styles.header} ref={headerRef}>
      <div className={styles.header_dept}>
        {renderStation()}
        {deptOptionTabs?.length ? (
          <div
            className={`${styles.header_dept_option} ${!isChoice ? styles.header_dept_cursor : ''}`}
            onClick={handleSwitchTabs}
          >
            <i className={styles.hdo_icon} />
            {renderSwitchTab()}
          </div>
        ) : (
          <Tooltip placement="bottomLeft" title={'暂未开通'} color="#323539">
            <div className={styles.header_dept_option}>
              <i className={styles.hdo_icon} />
            </div>
          </Tooltip>
        )}
      </div>
      {state.isShowTabs ? (
        <div
          className={styles.deptOption_mask}
          onClick={() => setState({ isShowTabs: !state.isShowTabs })}
        />
      ) : null}
    </div>
  );
});

export default connect(
  ({ centralizedControl }) => ({
    selectDeptObj: centralizedControl?.selectDeptObj || {},
  }),
  null,
  null,
  { forwardRef: true },
)(SwitchDept);
