import React from 'react';
import styles from './index.less';
import _ from 'lodash';
import moment from 'moment';
import message from '#/components/Message';
import Side from './pages/Side';
import Marquee from '@/pages/CentralizedControl/components/Marquee';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import AlertModal from '@/pages/CentralizedControl/components/AlertModal';
import TCentralizedControlBasePage from '@/base/TCentralizedControlBasePage';
import { connect } from 'dva';
import { Spin } from 'antd';
import { voice } from '@/utils/NewVoice';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { getDeptHeaderAlertData } from '@/services/centralizedControl';
import {
  ALERT_SHOW_ENUM,
  pageViewCodeModal,
  modalInfo,
  ThemeContext,
  DEPT_CODE_ENUM,
  selectDeptMenuCodeModal,
  TOTAL_CODE,
} from './helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import emitter from '#/utils/events';
import SlideInModal from '@/pages/CentralizedControl/components/SlideIn';
import ChartControl from '@/pages/CentralizedControl/components/ChartControl';
import FaultModal from '@/pages/CentralizedControl/components/FaultModal';
const { CLIENT_ENV } = process.env;

class CentralizedControl extends TCentralizedControlBasePage {
  childComRef = React.createRef();
  chartRef = React.createRef();
  marqueeRef = React.createRef();
  MQTTList = [];
  prefix = 'main';
  faultObj = {};
  voiceArr = [];
  lastTime = new Date() * 1;
  constructor(props) {
    super(props);
    this.state.alertObj = {};
    this.state.alertIds = [];
    this.state.alertLoading = {};
    this.state.comLoading = true;
    this.state.isShowChart = true;
    this.state.amapBounds = [];
    this.state.alertTotal = 0;
    this._getMainVisualMapData = this.getMainVisualMapData.bind(this);
  }

  componentDidMount() {
    emitter.on('visualMapData', this._getMainVisualMapData);
    mqttCentre.connect(
      undefined,
      undefined,
      CLIENT_ENV === 'release' ? 'wss://aout.gw-greenenergy.com:8083' : undefined,
      {
        clean: true,
      },
    );
    this._onInit(
      async () => {
        this.getAlertList();
        await this.initData();
        this.monitorMqttChange();
      },
      {
        optionPageInfo: {
          deptName: '光伏',
          deptNum: '01003080',
          deptViewType: 'photovoltaic',
          id: 1,
        },
      },
    );
    mqttCentre.subscribeReconnect(`${this.prefix}Reconnect`, async () => {
      this.lastTime = new Date() * 1;
      this.mqttConnectGetAlert();
      this.initData(true);
      // this.childComRef?.current?.subscribeReconnectFun &&
      //   this.childComRef?.current?.subscribeReconnectFun();
    });
  }

  componentWillUnmount() {
    mqttCentre.unsubscribeReconnect(`${this.prefix}Reconnect`);
    clearMqtt({ list: this.MQTTList, prefix: this.prefix });
    currency.destroy();
    voice.destory();
    SlideInModal.dismiss(true);
    emitter.on('visualMapData', this._getMainVisualMapData);
    mqttCentre.end();
  }

  mqttConnectGetAlert = async () => {
    const { selectDeptObj } = this.state;
    let params = {
      deptNumList: Object.keys(selectDeptObj || {}),
      currentPage: 1,
      size: 100,
    };
    let res = await getDeptHeaderAlertData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let alertObj = {},
        alertIds = [];
      _.forEach(res?.alertInfoBodyList || {}, (s) => {
        alertObj[s?.id] = { ...(s || {}) };
        alertIds.push(s?.id);
      });
      this.setState({
        alertObj,
        alertIds,
        alertTotal: res?.total || 0,
      });
    }
  };

  monitorMqttChange = () => {
    clearMqtt({ list: this.MQTTList, prefix: this.prefix });
    this.MQTTList = [];
    const { selectDeptObj = {} } = this.state;
    const { menuCode = '' } = this.props;
    this.MQTTList = [];
    Object.keys(selectDeptObj || {})?.forEach((s) => {
      this.MQTTList.push({
        key: `Message${s}`,
        side: 'web',
        value: '/#',
        isWildcard: true,
        mqttType: 'common',
        menuCode,
        deptNum: s,
      });
    });
    clientMqtt({
      list: this.MQTTList,
      callBack: this.clientMessage.bind(this),
      prefix: this.prefix,
    });
  };

  setVoiceData = (res, topic) => {
    let obj = { ...this.faultObj };
    let voiceArr = [];
    res?.forEach((n) => {
      if (Number(n?.popup ?? 0) === 0 || n?.workType === 'limitRun') return;
      obj[n.id] = { ...n, topic };
      let text = '';
      if (topic === 'securityAlertPopup') {
        text = this.securityVoiceStr(obj[n.id]);
      } else {
        text = this.voiceStr(obj[n.id]);
      }
      voiceArr.push({ text, id: n.id, deptNum: n?.deptNum || '', topic });
    });
    this.faultObj = obj;
    if (String(this.props.userMobile) !== '13269424998') {
      // 故障弹框
      voice.setCallBack(this.voiceCallBack);
      voice.add(voiceArr, { faultData: Object.values(obj).reverse() });
    }
  };

  clientMessage = (res, key, topic = '') => {
    switch (topic) {
      case 'alertMessage': // 告警信息
        currency.monitorMqtt(res, topic);
        this.setVoiceData(res, topic);
        this.marqueeRef?.current?.mqttMessage(res);
        break;
      case 'securityAlertPopup': // 告警
        this.setVoiceData(res, topic);
        break;
      case 'assetMessage': // 设备
        currency.monitorMqtt(res, topic);
        break;
      case 'statusCount': // 状态
        currency.monitorMqtt(res, topic);
        break;
      default:
        currency.monitorMqtt(res, topic);
        break;
    }
  };

  securityVoiceStr = (n) => {
    return `${moment(n?.createTime || moment().valueOf).format('YYYY-MM-DD HH:mm:ss')}：
    ${n?.description || ''} ${n?.alertClassify || ''}`;
  };

  voiceStr = (n) => {
    return `${moment(n?.createTime || moment().valueOf).format('YYYY-MM-DD HH:mm:ss')} ${
      n?.assetName || ''
    }：${n?.description || ''}${Number(n?.actived) ? '动作' : '复归'}`;
  };

  voiceCallBack = async (cur = {}) => {
    if (cur?.id && this.faultObj[cur.id] && this.voiceArr.indexOf(cur.id) === -1) {
      this.voiceArr.push(cur.id);
    }

    let faultData = this.voiceArr.map((n) => {
      return this.faultObj[n];
    });

    if (!faultData?.length) return;
    await SlideInModal.show(
      {
        deptNum: cur.deptNum,
        changeFaultModal: this.changeFaultModal,
        data: faultData.reverse(),
        positionType: ['bottom', 'bottom'],
        duration: 1000,
        ...this.state,
        ...this.props,
      },
      FaultModal,
    );
  };

  changeFaultModal = () => {
    SlideInModal.dismiss();
    Object.keys(this.faultObj).forEach((id) => {
      if (this.voiceArr.indexOf(id)) {
        delete this.faultObj[id];
      }
    });
    this.voiceArr = [];
  };

  getMainVisualMapData = (obj = {}) => {
    this.setState({
      amapBounds: obj?.bounds?.path || [],
    });
  };

  setPartsAndStatus = (obj = {}) => {
    this.setState({
      activeParts: obj,
    });
  };

  initData = async (bool = false) => {
    const { menuCode = '' } = this.props;
    const { selectDeptObj = {}, activeParts = {} } = this.state;
    let deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
      ? 'all'
      : Object.keys(selectDeptObj)[0] || '';
    let deptRes = {},
      statusRes = {};
    statusRes = await currency?.getDeviceStatus({
      deptNums: Object.keys(selectDeptObj),
      menuCode,
    });
    if (menuCode === DEPT_CODE_ENUM.StationMonitor) {
      await currency?.getDeptMenuTree(Object.keys(selectDeptObj)[0] || '');
    }
    if (activeParts?.code === 'E02L1') {
      deptRes = await currency.getDeptZuChuanData(
        {
          deptNums: Object.keys(selectDeptObj || {}),
          thirdClass: activeParts?.code || '',
          states: [...Object.keys(activeParts?.statusObj || {})],
          menuCode,
          size: menuCode !== DEPT_CODE_ENUM.StationMonitor ? 3 : 1,
          currentPage: 1,
          lastTime: this.lastTime,
        },
        bool,
      );
    } else {
      deptRes = await currency?.getDeptList(
        {
          deptNumList: Object.keys(selectDeptObj || {}),
          thirdClassList: [].concat(menuCode === DEPT_CODE_ENUM.StationMonitor ? ['SYZ01'] : [], [
            activeParts?.code
              ? activeParts?.code
              : Object.values(statusRes[deptN] || {})?.sort((a, b) => a?.sort - b?.sort)[0]
                  ?.assetType,
          ]),
          menuCode,
          stateList: Object.values(activeParts?.statusObj || {}),
          size: menuCode !== DEPT_CODE_ENUM.StationMonitor ? 3 : 1,
          currentPage: 1,
          modularCode: 'assetMatrix',
          lastTime: this.lastTime,
        },
        bool,
        TOTAL_CODE[menuCode],
      );
    }
    this.childComRef?.current?.subscribeReconnectFun &&
      this.childComRef?.current?.subscribeReconnectFun(deptRes);
    await this.setOptionChoice(true);
    this.setState({
      ...deptRes,
    });
  };

  getAlertList = async () => {
    const { selectDeptObj } = this.state;
    let params = {
      deptNumList: Object.keys(selectDeptObj || {}),
      currentPage: 1,
      size: 100,
      confirmed: '0',
    };
    let res = await getDeptHeaderAlertData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let alertObj = {},
        alertIds = [];
      _.forEach(res?.alertInfoBodyList || {}, (s) => {
        alertObj[s?.id] = { ...(s || {}) };
        alertIds.push(s?.id);
      });
      this.setState({
        alertObj,
        alertIds,
        alertLoading: false,
        alertTotal: res?.total || 0,
      });
    } else {
      const text = res?.message || '请求数据失败';
      message.warning(text);
      this.setState({
        alertLoading: false,
      });
    }
  };

  reset = async () => {
    await currency.setState({
      activeControlInfo: { ...(currency?.defaultActiveControlInfo || {}) },
      activeAsset: null,
    });
    (await this.childComRef?.current?.reset) && this.childComRef?.current?.reset();
  };

  onMouseChange = (type = '') => {
    const { menuCode = '' } = this.props;
    const { optionPageInfo = {} } = this.state;
    if (
      menuCode === DEPT_CODE_ENUM.StationMonitor &&
      optionPageInfo?.deptViewType === DEPT_CODE_ENUM.DeptFanView
    ) {
      this.setState({
        isShowChart: type === 'enter' ? true : false,
      });
    }
  };

  renderHeader = () => {
    const { alertLoading, alertObj = {}, alertIds = [], alertTotal = 0 } = this.state;
    const { initGlobalData, menuCode } = this.props;
    let topActive = menuCode === DEPT_CODE_ENUM.CenterMonitor ? 'device' : '';
    const innerComp = (params = {}) => {
      return !alertLoading ? (
        <Marquee
          modalInfo={modalInfo}
          modal={AlertModal}
          dataEnum={ALERT_SHOW_ENUM}
          ref={this.marqueeRef}
          alertObj={alertObj}
          alertIds={alertIds}
          alertTotal={alertTotal}
          {...params}
          topActive={topActive}
        />
      ) : (
        <div className={styles.alertSpin}>
          <Spin />
        </div>
      );
    };
    const { hasHomeButton, showWeatherIcon } = initGlobalData?.homeConfig || {};
    return (
      <div className={styles.centralizedControl_left_header}>
        {this.renderContent(hasHomeButton)}
        {innerComp({ hasHomeButton, showWeatherIcon })}
      </div>
    );
  };

  renderSon = () => {
    const { menuCode = '' } = this.props;
    const { optionPageInfo = {}, comLoading, isShowChart } = this.state;
    const deptViewType = optionPageInfo?.deptViewType || '',
      isShowEnter =
        menuCode === DEPT_CODE_ENUM.StationMonitor && deptViewType === DEPT_CODE_ENUM.DeptFanView
          ? isShowChart
          : true,
      ComPage =
        pageViewCodeModal[menuCode][deptViewType] || pageViewCodeModal.StationMonitor.DeptView;
    return (
      <>
        <div className={styles.centralizedControl_left}>
          {this.renderHeader()}
          <div className={styles.centralizedControl_left_container}>
            {comLoading ? (
              <SpinLoading />
            ) : (
              <div
                className={styles.clc_content}
                onMouseEnter={this.onMouseChange.bind(this, 'enter')}
                onMouseLeave={this.onMouseChange.bind(this, 'leave')}
              >
                {this.childComRef?.current && isShowEnter ? (
                  <ChartControl
                    pageOperate={deptViewType}
                    reset={this.reset.bind(this)}
                    ref={this.chartRef}
                    chart={this.childComRef}
                  />
                ) : null}
                <ComPage
                  {...this.props}
                  {...this.state}
                  ref={this.childComRef}
                  setChoice={this.setOptionChoice.bind(this)}
                  setPartsAndStatus={this.setPartsAndStatus.bind(this)}
                />
              </div>
            )}
          </div>
        </div>
        <div className={styles.centralizedControl_side}>
          <Side {...this.props} {...this.state} />
        </div>
      </>
    );
  };

  render() {
    const {
      spinLoading,
      amapBounds = [],
      deptList = [],
      deptSelectType = '',
      optionPageInfo = {},
      selectDeptObj = {},
    } = this.state;
    const { buttonPermissions = [], menuCode = '' } = this.props;
    if (spinLoading) {
      return this._onLoadingRender(false, true);
    }
    let contextProps = {
      amapBounds,
      deptList,
      deptSelectType,
      optionPageInfo,
      selectDeptObj,
      menuCode,
      buttonPermissions,
    };
    return (
      <div className={styles.centralizedControl} id="centralizedControl">
        <ThemeContext.Provider value={{ ...contextProps }}>
          {this.renderSon()}
        </ThemeContext.Provider>
      </div>
    );
  }
}

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
  buttonPermissions: global?.configure?.buttonPermissions || [],
  initGlobalData: global?.configure.initGlobalData || {},
}))(CentralizedControl);
