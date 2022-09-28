import React, { useRef, forwardRef, useImperativeHandle, useEffect } from 'react';
import _ from 'lodash';
import styles from './index.less';
import QueueAnim from 'rc-queue-anim';
import { connect } from 'dva';
import { Select, Tooltip } from 'antd';
import { history } from 'umi';
import { useSetState } from 'ahooks';
import { ImageRes } from '@/assets/img/control/index';
import { ENUM_OPERATE_VIEW, MAIN_DEPT_SWITCH_ENUM } from '@/pages/helper';
import hocModal from '@/components/ModalHoc';
import SearchPage from '@/components/SearchPage/cindex';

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
    showSearch,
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
    cIds: history?.location?.query?.qid ? [history?.location?.query?.qid] : [],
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
    const deptList = (props?.deptList ?? []).filter((n) => n.deptName !== '全部项目');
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
            cIds,
            checkList, //选中的数据
            selectFiltrate,
          } = obj;
          let cs = [...cIds];
          if (cs.length === 0) {
            cs = deptList.map((n) => n.deptNum);
          }
          let isAll = deptList.length === cs.length;
          setState({
            cIds: cIds,
            selectFiltrate: selectFiltrate,
            activeDept: {
              deptName: cIds.length === 0 ? '全部项目' : checkList.map((n) => n.deptName).join('+'),
            },
          });
          upDataPage({
            label: cs,
            deptNum: cs,
            disPlay: cs.length > 1 ? 'all' : '',
            key: '',
          });
          hocModal.dismiss();
        },
        cIds: state.cIds,
        deptList: deptList,
        selectFiltrate: state.selectFiltrate,
        isMultiple: true,
        isAll: true,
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
            showSearch={showSearch}
            defaultValue={`${getStionLable(options, deptNum)}`}
            dropdownClassName={styles.select_dropDown}
            bordered={false}
            onChange={(a, b) => {
              if (b?.key === '0' && b?.label === 'all') {
                const cs = options.map((n) => n.value);
                upDataPage({
                  label: cs,
                  deptNum: cs,
                  disPlay: cs.length > 1 ? 'all' : '',
                  key: '',
                });
              } else {
                upDataPage(b);
              }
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
