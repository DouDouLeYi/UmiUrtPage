import React, { useRef, forwardRef, useImperativeHandle, useEffect } from 'react';
import _ from 'lodash';
import styles from './index.less';
import QueueAnim from 'rc-queue-anim';
import { connect } from 'dva';
import { Select, Tooltip } from 'antd';
import { useSetState } from 'ahooks';
import { ImageRes } from '@/assets/img/control/index';
import { ENUM_OPERATE_VIEW, MAIN_DEPT_SWITCH_ENUM } from '@/pages/helper';
import hocModal from '@/components/ModalHoc';
import SearchPage from '@/components/SearchPage/newIndex';

const { Option } = Select;

const filterList = (dataList) => {
  return _.map(dataList || [], (m) => {
    return {
      label: m.deptName,
      value: m.deptNum,
      latitude: m.latitude,
      longitude: m.longitude,
      deptId: m.deptId,
    };
  });
};

const getStionLable = (array, selectId) => {
  let arr = array.filter((n) => n.value === selectId);
  if (arr.length > 0) return arr[0]?.label || '';
  return '';
};

const SwitchDept = forwardRef((props, ref) => {
  const {
    optionPageType,
    deptOptionTabs,
    deptId,
    deptNum,
    deptList,
    checkDeptList,
    isChoice,
    upDataPage,
    handelTabView,
    dispatch,
    isShowSwitchTabs,
    allDeptList,
    deptSwitchType,
    disPlay,
    deptAll,
    checkType,
    isReset,
    hiddenSwitchTabsBox,
  } = props;
  const [state, setState] = useSetState({
    isShowTabs: false,
    message: '',
    activeDept: {},
    renderFilterList: [],
    projectData: {},
    classificationData: {},
    classification: {},
    classificationPreselectedType: {},
    allProject: { deptNum: deptNum !== 'all' ? '' : 'all', isActive: deptNum === 'all' },
    projectListNum: 0,
    allDataObj: {},
    activeProjectType: {},
  });
  const headerRef = useRef();

  const setActiveDept = () => {
    setState({
      activeDept: deptAll,
    });
  };

  const _onInit = async () => {
    setState({
      isShowTabs: false,
      message: '',
    });
    if (deptNum === 'all') {
      setActiveDept();
    } else {
      const checkDept = deptList?.filter((_d) => _d?.deptNum !== 'all' && _d?.deptNum === deptNum);
      let projectData = {},
        classificationPreselectedType = { xiangmu: {}, projectType: {}, shengfen: {}, kehu: {} };

      _.forEach(checkDept, (_c) => {
        projectData[_c?.deptNum] = { ...(_c || {}) };
        classificationPreselectedType.xiangmu[_c?.deptNum] = { ...(_c || {}) };
      });

      setState({
        projectData,
        classificationPreselectedType,
        activeDept: checkDept[0] || {},
      });
    }
  };

  useImperativeHandle(ref, () => {
    return {
      _onInit,
    };
  });

  useEffect(async () => {
    dispatch({
      type: 'PhotovoltaicTV/onChangeData',
      payload: {
        deptList,
        deptId,
        deptNum,
        checkDeptList,
        allDeptList,
        disPlay,
      },
    });
    await _onInit();
    return () => {
      setState({
        echoList: new window.Map(),
      });
    };
  }, []);

  useEffect(async () => {
    dispatch({
      type: 'PhotovoltaicTV/onChangeData',
      payload: {
        deptList,
        deptId,
        deptNum,
        checkDeptList,
        allDeptList,
        disPlay,
      },
    });
  }, [checkDeptList]);

  // 收起展开tabs
  const handelSwitchTabs = () => {
    if (!isChoice) return;
    setState({
      isShowTabs: !state.isShowTabs,
    });
  };

  // 切换视图
  const changeTabsView = (obj = {}) => {
    if (obj.deptViewType !== optionPageType) {
      handelTabView(obj, true);
      setState({
        isShowTabs: !state.isShowTabs,
      });
    }
  };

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
          let deptInfo = { ...(state.activeDept || {}) };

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
              _.forEach(Object.keys(classificationData || {}), (_c) => {
                deptInfo.deptName += `${deptInfo.deptName?.length ? '+' : ''}${
                  classificationData[_c]?.val || ''
                }`;
              });
              _.forEach(Object.keys(projectData || {}), (_c) => {
                const slide = projectData[_c];
                deptInfo.deptName += `${deptInfo.deptName?.length ? '+' : ''}${
                  slide?.val || slide?.deptName || ''
                }`;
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
                deptList.filter((_d) => _d?.deptNum === deptInfo?.deptNum[0]),
              );
            } else {
              _deptList = [].concat(
                [
                  {
                    ...(deptInfo || {}),
                    deptNum: deptInfo?.disPlay === 'all' ? 'all' : deptInfo?.deptNum[0] || '',
                  },
                ],
                deptList.filter((_d) => _d?.deptNum !== 'all'),
              );
            }
            upDataPage(deptInfo, deptList);
          } else {
            const _deptInfo = Object.values(projectData)[0];
            let _deptAll = { ...deptAll, disPlay: '' };
            if (state.activeDept?.deptNum !== _deptInfo?.code) {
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
            activeDept: deptInfo,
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

  // 场站视图内容tabs
  const renderSwitchTab = () => {
    const { isShowTabs } = state;
    return (
      <QueueAnim className={styles.headerContainer_QueueAnim} type={['top', 'top']} duration={200}>
        {isShowTabs ? (
          <div className={styles.headerContainer_dept_tabs} key="switchDept">
            {_.map(deptOptionTabs || [], (item) => {
              const { deptViewType = '' } = item;
              const isDeptView = optionPageType === deptViewType;
              return (
                <div
                  className={styles.hdt_slide}
                  onClick={() => changeTabsView(item)}
                  key={item?.deptViewType || ''}
                >
                  <img
                    alt=""
                    src={ENUM_OPERATE_VIEW[deptViewType]?.url || ''}
                    className={`${styles.hdt_slide_img} ${isDeptView ? styles.hdt_active_img : ''}`}
                  />
                  <span className={styles.hdt_slide_name}>
                    {ENUM_OPERATE_VIEW[deptViewType]?.name || ''}
                  </span>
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
    const options = filterList(deptList);
    return (
      <div className={styles.hl_deptSelect}>
        {deptSwitchType === MAIN_DEPT_SWITCH_ENUM.ENUM_SELECT ? (
          <Select
            defaultValue={`${getStionLable(options, deptNum)}`}
            dropdownClassName={styles.select_dropDown}
            bordered={false}
            onChange={(a, b) => {
              upDataPage(b);
            }}
            disabled={!isChoice}
          >
            {_.map(options || [], (_t, _i) => {
              return (
                <Option
                  key={_t?.deptId || _i}
                  label={_t?.value || ''}
                  value={_t?.label || ''}
                  className={styles.select_option}
                >
                  {_t?.label || ''}
                </Option>
              );
            })}
          </Select>
        ) : null}
        {deptSwitchType === MAIN_DEPT_SWITCH_ENUM.ENUM_SEARCH ? (
          <div
            className={`${styles.hl_deptSearch} ${!isChoice ? styles.hl_nodeptSearch : ''}`}
            onClick={openSearch}
          >
            <div className={styles.hl_deptSearch_name}>{state?.activeDept?.deptName || ''}</div>
            <img src={ImageRes.energy_search} className={styles.hl_deptSearch_img} />
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className={`${styles.headerContainer}`} ref={headerRef}>
      <div
        className={`${styles.headerContainer_left}`}
        style={{ width: hiddenSwitchTabsBox ? 'auto' : '320px' }}
      >
        {renderStation()}
        {/*{isShowSwitchTabs ? (*/}
        {/*  <div*/}
        {/*    className={`${styles.headerContainer_left_option} ${*/}
        {/*      !isChoice ? styles.headerContainer_left_cursor : ''*/}
        {/*    }`}*/}
        {/*    onClick={handelSwitchTabs}*/}
        {/*  >*/}
        {/*    <i className={styles.hlo_icon} />*/}
        {/*    {renderSwitchTab()}*/}
        {/*  </div>*/}
        {/*) : !hiddenSwitchTabsBox ? (*/}
        {/*  <Tooltip placement="bottomLeft" title={'暂未开通'} color="#323539">*/}
        {/*    <div className={styles.headerContainer_left_option}>*/}
        {/*      <i className={styles.hlo_icon} />*/}
        {/*    </div>*/}
        {/*  </Tooltip>*/}
        {/*) : (*/}
        {/*  ''*/}
        {/*)}*/}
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

export default connect(({}) => ({}), null, null, { forwardRef: true })(SwitchDept);
