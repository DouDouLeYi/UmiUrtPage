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
import SearchPage from '@/components/SearchPage/cindex';
import { currency } from '@/pages/CentralizedControl/js/currency';

const SwitchDept = forwardRef((props, ref) => {
  const {
    deptOptionTabs,
    optionPageInfo,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    deptList,
    showPageDeptObj,
    selectDeptObj,
    isChoice,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
            cIds,
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            checkList, //选中的数据
            selectFiltrate,
          } = obj;
          setState({
            cIds: cIds,
            selectFiltrate: selectFiltrate,
          });
          hocModal.dismiss();
        },
        cIds: state.cIds,
        selectFiltrate: state.selectFiltrate,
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
