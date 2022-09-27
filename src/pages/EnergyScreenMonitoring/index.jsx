import React from 'react';
import styles from './index.less';
import _ from 'lodash';
import Side from './Side';
import message from '#/components/Message';
import Marquee from '@/components/Marquee';
import AlertModal from '@/components/AlertModal';
import TControlMainBasePage from '@/base/TControlMainBasePage';
import ViewPages from '@/pages/EnergyScreenMonitoring/ViewPages';
import { Spin } from 'antd';
import { connect } from 'dva';
import { HttpCode } from '#/utils/contacts';
import { getDeptHeaderAlertData } from '@/services/monitoring';
import { MQTT_ENUM } from './helper';
import { mqttCentre } from '#/utils/mqttCentre';
import { OPTION_ENUM } from '@/pages/EnergyScreenMonitoring/Side/helper';
import {
  ENUM_OPERATE_CODE,
  STATIONTYPE_ENUM,
  MAIN_DEPT_SWITCH_ENUM,
  clientMqtt,
  clearMqtt,
} from '@/pages/helper';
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

const { CLIENT_ENV } = process.env;

@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))
class ScreenMonitoring extends TControlMainBasePage {
  viewPagesRef = React.createRef();
  sideRef = React.createRef();
  marqueeRef = React.createRef();
  prefix = 'screenMain';
  mqttList = [];

  constructor(props) {
    super(props);
    this.state.alertDeptObj = [];
    this.state.alertObj = new window.Map();
    this.state.alertLoading = true;
    this.state.optionPageType = ENUM_OPERATE_CODE.OPERATE_MATRIX_VIEW; //默认是大屏展示
    this.state.alertCount = 0;
  }

  componentWillUnmount() {
    clearMqtt({ list: this.mqttList, prefix: this.prefix });
  }

  handleOptionPageType = ({ type, deptNum = '' }) => {
    this.setState({ optionPageType: type }, () => {});
  };

  componentDidMount() {
    let hisDeptNum = this.props.history?.location?.query?.qid || '';
    if (hisDeptNum) this.handleOptionPageType({ type: 'MatrixView', deptNum: hisDeptNum });
    this.onInite('all', hisDeptNum);
    mqttCentre.connect(
      undefined,
      undefined,
      CLIENT_ENV === 'release' ? 'wss://aout.gw-greenenergy.com:8083' : undefined,
      {
        clean: true,
      },
    );
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData', //dva存入场站类型
      payload: {
        stationType: STATIONTYPE_ENUM.ENERGYSCREENMONITORING, //储能
      },
    });
  }

  onInite = (deptNum = '', qid = '') => {
    this._onInite(
      async () => {
        await this.getAlertList();
        await this.monitorMqtt();
      },
      {
        deptResUrl: '/energystorage/dept/getDeptView',
        deptOptionTabIndex: 1,
        deptSwitchType: MAIN_DEPT_SWITCH_ENUM.ENUM_SELECT,
        showSearch: true,
        type: deptNum !== 'all' ? '' : 'all',
        deptNum: qid || deptNum,
      },
    );
    mqttCentre.subscribeReconnect(
      `${this.prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}Reconnect`,
      async () => {
        const { checkDeptList } = this.state;
        let params = {
          confirmed: '0',
          size: 100,
          currentPage: 1,
          deptNumList: checkDeptList || [],
        };
        let res = await getDeptHeaderAlertData('/common-monitor/common/alert/listAlerts', params);
        if (res?.statusCode === HttpCode.SUCCESS) {
          let alertObj = new window.Map();
          _.map(Object.keys(res?.data || {}), (_t) => {
            const deptSlide = res?.data[_t] || {};
            _.map(deptSlide?.list || [], (_s) => {
              if (!alertObj.has(_s?.id)) {
                alertObj.set(_s?.id, {
                  ...(_s || {}),
                  description: `${_s?.description ?? ''}${Number(_s?.actived) ? '动作' : '复归'}`,
                });
              }
            });
          });
          this.setState({
            alertDeptObj: res?.data || {},
            alertObj,
            alertCount: res?.total || 0,
          });
        }
      },
    );
  };

  monitorMqtt = () => {
    const mqttStaticObj = {
      key: 'alertMessage',
      side: 'web',
      mqttType: 'common',
    };
    this.state.checkDeptList?.forEach((c) => {
      this.mqttList.push({
        ...mqttStaticObj,
        value: '/alertMessage',
        deptNum: c,
        key: `${c}mainAlertMessage`,
      });
    });
    clientMqtt({
      list: this.mqttList,
      callBack: (res) =>
        this.marqueeRef?.current?.mqttMessage && this.marqueeRef?.current?.mqttMessage(res),
      prefix: this.prefix,
    });
  };

  // 头部告警列表
  getAlertList = async () => {
    const { checkDeptList } = this.state;
    let params = {
      confirmed: '0',
      size: 10,
      currentPage: 1,
      deptNumList: checkDeptList || [],
    };
    let res = await getDeptHeaderAlertData('/common-monitor/common/alert/listAlerts', params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let alertObj = new window.Map();
      _.map(Object.keys(res?.data || {}), (_t) => {
        const deptSlide = res?.data[_t] || {};
        _.map(deptSlide?.list || [], (_s) => {
          if (!alertObj.has(_s?.id)) {
            alertObj.set(_s?.id, {
              ...(_s || {}),
              description: `${_s?.description ?? ''}${Number(_s?.actived) ? '动作' : '复归'}`,
            });
          }
        });
      });
      this.setState({
        alertDeptObj: res?.data || {},
        alertObj,
        alertLoading: false,
        alertCount: res?.total || 0,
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
    clearMqtt({ list: this.mqttList, prefix: this.prefix });
    this.setState(
      {
        alertLoading: true,
      },
      async () => {
        await this.getAlertList();
        await this.monitorMqtt();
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
    if (this.state.optionPageType === obj.deptViewType) return;
    this.handleOptionPageType({ type: obj.deptViewType ?? 'MapView' });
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
      checkDeptList,
      deptNum,
      alertCount,
      disPlay,
    } = this.state;
    //判断展示大屏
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
          {optionPageInfo?.deptViewType ? (
            <div className={styles.mc_l_header}>
              <div className={styles.mlh_switch}>{this.renderContent(1)}</div>
              <div className={styles.mc_l_marquee}>
                {!alertLoading ? (
                  <Marquee
                    data={alertObj}
                    modalInfo={modalInfo}
                    modal={AlertModal}
                    dataEnum={ALERT_SHOW_ENUM}
                    ref={this.marqueeRef}
                    alertCount={alertCount}
                    requestObj={{
                      type: '/common-monitor/common/alert/system/alert/type',
                      info: '/common-monitor/common/alert/listAlerts',
                      edit: '/common-monitor/common/alert/batch/edit',
                      export: '/common-monitor/common/alert/export',
                    }}
                    buttonPermissions={{
                      success: 'EnergyStorageDeviceMonitoringAlertConfirmed',
                      clear: 'EnergyStorageDeviceMonitoringAlertDelete',
                    }}
                  />
                ) : (
                  <div className={styles.alertSpin}>
                    <Spin />
                  </div>
                )}
              </div>
            </div>
          ) : null}
          {optionPageInfo?.deptViewType && checkDeptList?.length ? (
            <ViewPages
              ref={this.viewPagesRef}
              deptInfo={deptInfo}
              deptNum={deptNum}
              checkDeptList={checkDeptList}
              optionPageType={optionPageType}
              optionPageInfo={optionPageInfo}
              deptOptionTabs={deptOptionTabs}
              isChoice={isChoice}
              menuCode={this.props.menuCode}
              setOptionChoice={this.setOptionChoice.bind(this)}
              equipmentData={_.throttle(this.equipmentData.bind(this), 800)}
            />
          ) : null}
        </div>
        {optionPageInfo?.deptViewType && checkDeptList?.length ? (
          <Side
            ref={this.sideRef}
            checkDeptList={checkDeptList}
            menuCode={this.props.menuCode}
            initDis={this.state.disPlay}
          />
        ) : null}
      </div>
    );
  }
}

export default ScreenMonitoring;
