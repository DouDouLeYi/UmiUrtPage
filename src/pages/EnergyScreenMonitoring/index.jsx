import React from 'react';
import styles from './index.less';
import _ from 'lodash';
import Side from './Side';
import message from '#/components/Message';
import EnergyScreen from './ViewPages/EnergyScreen';
import Marquee from '@/components/Marquee';
import AlertModal from '@/components/AlertModal';
import base from './base';
import ViewPages from '@/pages/EnergyScreenMonitoring/ViewPages';
import { Spin } from 'antd';
import { connect } from 'dva';
import { HttpCode } from '#/utils/contacts';
import { getDeptHeaderAlertData } from '@/services/monitoring';
import { OPTION_ENUM } from '@/pages/EnergyScreenMonitoring/Side/helper';
import { ENUM_OPERATE_CODE, STATIONTYPE_ENUM, MAIN_DEPT_SWITCH_ENUM } from '@/pages/helper';

const ALERT_SHOW_ENUM = [
  {
    name: 'alertType',
  },
  {
    name: 'deptName',
    line: true,
  },
  {
    name: 'description',
    line: true,
    ellipsis: true,
  },
  {
    name: 'createTime',
    line: true,
  },
];
@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))
class ScreenMonitoring extends base {
  viewPagesRef = React.createRef();
  sideRef = React.createRef();

  constructor(props) {
    super(props);
    this.state.alertDeptObj = [];
    this.state.alertObj = new window.Map();
    this.state.alertLoading = true;
    this.state.optionPageType = ENUM_OPERATE_CODE.OPERATE_MAP_VIEW; //默认是大屏展示
  }

  componentWillUnmount() {}

  componentDidMount() {
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData', //dva存入场站类型
      payload: {
        stationType: STATIONTYPE_ENUM.ENERGYSCREENMONITORING, //储能
      },
    });
  }

  onInite = () => {
    this._onInite(
      async () => {
        this.getAlertList();
      },
      {
        deptResUrl: '/energystorage/dept/getDeptView',
        deptOptionTabIndex: 1,
        deptSwitchType: MAIN_DEPT_SWITCH_ENUM.ENUM_SEARCH,
      },
    );
  };

  // 头部告警列表
  getAlertList = async () => {
    const { checkDeptList } = this.state;
    let params = {
      deptNums: checkDeptList || [],
    };
    let res = await getDeptHeaderAlertData(
      '/energystorage/alert/list/dept/asset/warning/message',
      params,
    );
    if (res?.statusCode === HttpCode.SUCCESS) {
      let alertObj = new window.Map();
      _.map(Object.keys(res?.data || {}), _t => {
        const deptSlide = res?.data[_t] || {};
        _.map(deptSlide?.list || [], _s => {
          if (!alertObj.has(_s?.id)) {
            alertObj.set(_s?.id, { ...(_s || {}) });
          }
        });
      });
      this.setState({
        alertDeptObj: res?.data || {},
        alertObj,
        alertLoading: false,
      });
    } else {
      const text = res?.message || '请求数据失败';
      message.warning(text);
      this.setState({
        alertLoading: false,
      });
    }
  };

  // 切换场站视图
  _upDataPage = async (obj = {}) => {
    this.setState(
      {
        alertLoading: true,
      },
      () => {
        this.getAlertList();
      },
    );
    this.sideRef?.current?._onInit();
    // this.viewPagesRef?.current?._upDataOption(obj);
    this.viewPagesRef?.current[obj?.deptViewType]?.current?._onInit();
    this.viewPagesRef?.current[obj?.deptViewType]?.current?._upData &&
      this.viewPagesRef?.current[obj?.deptViewType]?.current?._upData();
  };

  // 更新视图
  _handelTabView = (obj = {}) => {
    this.viewPagesRef?.current?._upDataOption(obj);
  };

  // 单个设备
  equipmentData = (obj = {}) => {
    const { slide = {} } = obj;
    let _param = {
      ...obj,
      deptViewType:
        JSON.stringify(slide) === '{}' ? OPTION_ENUM.ENUM_ENERGY : OPTION_ENUM.ENUM_EQUIPMENT,
    };
    this.sideRef?.current?._upDataOption(_param);
  };

  enterHome = ({ data }) => {
    //大屏进入矩阵页面事件
    this.setState({
      optionPageType: data.data.value,
    });
    if (data?.data?.value === ENUM_OPERATE_CODE.OPERATE_MATRIX_VIEW) {
      this.onInite();
    }
  };

  render() {
    let {
      errorMsg,
      spinLoading,
      deptList = [],
      alertObj,
      alertLoading,
      deptInfo = {},
      optionPageType,
      optionPageInfo,
      deptOptionTabs,
      isChoice,
    } = this.state;
    //判断展示大屏
    if (optionPageType === ENUM_OPERATE_CODE.OPERATE_MAP_VIEW) {
      return <EnergyScreen enterHome={this.enterHome} />;
    }
    if (spinLoading) {
      return this._onLoadingRender(false, true);
    }
    if (errorMsg.length) {
      return this._onErrorRender(errorMsg, false, true);
    }
    if (!deptList.length) {
      return this._onEmptyRender(false, true);
    }
    const modalInfo = { title: '告警', type: 'realTime' };
    return (
      <div className={styles.matrixContainer} id="enery_screen">
        <div className={styles.mc_l}>
          <div className={styles.mc_l_header}>
            <div className={styles.mlh_switch}>{this.renderContent()}</div>
            <div className={styles.mc_l_marquee}>
              {!alertLoading ? (
                <Marquee
                  data={alertObj}
                  modalInfo={modalInfo}
                  modal={AlertModal}
                  dataEnum={ALERT_SHOW_ENUM}
                  requestObj={{
                    type: '/energystorage/alert/system/alert/type',
                    info: '/energystorage/alert/info',
                    edit: '/energystorage/alert/batch/edit',
                    export: '/energystorage/alert/export',
                  }}
                />
              ) : (
                <div className={styles.alertSpin}>
                  <Spin />
                </div>
              )}
            </div>
          </div>
          {optionPageInfo?.deptViewType ? (
            <ViewPages
              ref={this.viewPagesRef}
              deptInfo={deptInfo}
              optionPageType={optionPageType}
              optionPageInfo={optionPageInfo}
              deptOptionTabs={deptOptionTabs}
              isChoice={isChoice}
              setOptionChoice={this.setOptionChoice.bind(this)}
              equipmentData={_.throttle(this.equipmentData.bind(this), 800)}
            />
          ) : null}
        </div>
        <Side ref={this.sideRef} />
      </div>
    );
  }
}

export default ScreenMonitoring;
