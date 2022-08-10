import React, { useRef, forwardRef } from 'react';
import _ from 'lodash';
import styles from './index.less';
import QueueAnim from 'rc-queue-anim';
import { Tooltip } from 'antd';
import { getDvaApp } from 'umi';
import { useSetState } from 'ahooks';
import { ImageRes } from '@/assets/img/control/index';
import { ENUM_OPERATE_VIEW } from '@/pages/helper';
import hocModal from '@/components/ModalHoc';
import SearchPage from '@/components/SearchPage/cindex';
import { selectDeptMenuCodeModal } from '@/pages/CentralizedControl/helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { CentralizedTrackEvent } from '@/utils/analysis';
import { HomeButton } from '#/components/HeaderWithHome';

const SwitchDept = forwardRef((props) => {
  const {
    deptOptionTabs,
    optionPageInfo,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    selectDeptObj,
    isChoice,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    handleTabView,
  } = props;
  const [state, setState] = useSetState({
    isShowTabs: false,
    deptName: '',
    renderFilterList: [],
    projectData: {},
    classificationData: {},
    classification: {},
    classificationPreselectedType: {},
    // allProject: { deptNum: deptNum !== 'all' ? '' : 'all', isActive: deptNum === 'all' },
    projectListNum: 0,
    allDataObj: {},
    activeProjectType: {},
    currentStation: [],
  });
  const headerRef = useRef();
  React.useEffect(() => {
    let allList = _.uniqBy(props?.deptList ?? [], 'deptNum');
    let array = Object.values(selectDeptObj ?? {});

    if (allList.length > 0 && array.length === allList.length) {
      return setState({
        deptName: selectDeptMenuCodeModal.checkbox?.includes(props?.menuCode)
          ? '全部项目'
          : array[0]?.deptName || '',
        currentStation: array,
      });
    }
    if (array.length === 1) {
      return setState({ deptName: array[0]?.deptName, currentStation: array });
    }
    return setState({ deptName: array.map((n) => n.deptName).join('+') });
  }, [selectDeptObj]);

  const openSearch = () => {
    if (!isChoice) return;
    CentralizedTrackEvent(`场站筛选切换`);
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
            checkList, //选中的数据
            selectFiltrate,
          } = obj;
          setState({
            cIds: cIds,
            selectFiltrate: selectFiltrate,
          });
          props?.upDataPage && props?.upDataPage(checkList);
          hocModal.dismiss();
        },
        cIds: state.cIds,
        selectFiltrate: state.selectFiltrate,
        searchParams: {
          menuCode: getDvaApp()?._store?.getState()?.global?.configure?.menuCode || '',
        },
        requestAddress: {
          data: '/energystorage/historyData/item/show',
          type: '/energystorage/historyData/dept/type',
          his: '/common-monitor/config/searchHistory/listSearchHistory',
          del: '/common-monitor/config/searchHistory/removeHistory',
          sea: '/common-monitor/config/searchHistory/insertSearchHistory',
        },
      },
      SearchPage,
    );
  };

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
      currency.initAsset();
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
            {_.map(deptOptionTabs || [], (item) => {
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
    const isHas = props?.deptList?.length > 1;
    if (!isHas) return null;
    return (
      <React.Fragment>
        <div
          className={`${styles.hl_deptSearch} ${!isChoice ? styles.hl_nodeptSearch : ''}`}
          onClick={openSearch}
        >
          <div className={styles.hl_deptSearch_name}>{state?.deptName || ''}</div>
          <img src={ImageRes.energy_search} className={styles.hl_deptSearch_img} />
        </div>
        <div style={{ width: '6px', height: '58px', background: '#161a1d' }} />
      </React.Fragment>
    );
  };

  return (
    <div className={styles.header} ref={headerRef}>
      {props.hasHomeButton ? (
        <React.Fragment>
          <HomeButton />
          <div style={{ width: '6px', height: '58px', background: '#161a1d' }} />
        </React.Fragment>
      ) : null}
      <div className={styles.header_dept}>
        {renderStation()}
        {(deptOptionTabs?.length ?? 0) > 1 ? (
          <React.Fragment>
            <div
              className={`${styles.header_dept_option} ${
                !isChoice ? styles.header_dept_cursor : ''
              }`}
              onClick={handleSwitchTabs}
            >
              <i className={styles.hdo_icon} />
              {renderSwitchTab()}
            </div>
            <div style={{ width: '6px', height: '58px', background: '#161a1d' }} />
          </React.Fragment>
        ) : null}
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

export default SwitchDept;
