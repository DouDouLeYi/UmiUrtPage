import React from 'react';
import styles from './index.less';
import _ from 'lodash';
import message from '#/components/Message';
import Side from './pages/Side';
import Marquee from '@/pages/CentralizedControl/components/Marquee';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import AlertModal from '@/pages/CentralizedControl/components/AlertModal';
import TCentralizedControlBasePage from '@/base/TCentralizedControlBasePage';
import { connect } from 'dva';
import { Spin } from 'antd';
import { voice } from '@/utils/voice';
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
} from './helper';
import emitter from '#/utils/events';
import SlideInModal from '@/pages/Centralized/components/SlideIn';
import ChartControl from '@/pages/CentralizedControl/components/ChartControl'; //, { POSITION_TYPE }
// import FaultModal from '@/pages/Centralized/components/FaultModal';
// import { SECONDARY_HEAD_STATE } from '@/pages/Centralized/AirForce/components/EventFlow/Record/helper';
// import moment from 'moment';

class CentralizedControl extends TCentralizedControlBasePage {
  childComRef = React.createRef();
  chartRef = React.createRef();
  constructor(props) {
    super(props);
    this.state.alertObj = {};
    this.state.alertLoading = {};
    this.state.comLoading = true;
    this.state.isShowChart = true;
    this.state.amapBounds = [];
    this.state.voiceArr = [{ text: '', id: 0 }];
    this._getMainVisualMapData = this.getMainVisualMapData.bind(this);
  }

  componentDidMount() {
    // if (String(this.props.userMobile) !== '13269424998') {
    //   // 故障弹框 参数 -> params 组件
    //   voice.setCallBack(this.voiceCallBack);
    //   voice.add(voiceArr, { faultData: faultData.reverse() });
    // }
    emitter.on('visualMapData', this._getMainVisualMapData);
    currency.monitorMqtt();
    mqttCentre.connect();
    this._onInit(
      async () => {
        await this.getAlertList();
        await this.initData();
      },
      {
        optionPageInfo: {
          deptName: '光伏111',
          deptNum: '01003080',
          deptViewType: 'photovoltaic',
          id: 1,
        },
      },
    );
  }

  componentWillUnmount() {
    currency.destroy();
    voice.destory();
    SlideInModal.dismiss(true);
    emitter.on('visualMapData', this._getMainVisualMapData);
    mqttCentre.end();
  }

  voiceStr = () => {
    // const isNot = n.eventState === SECONDARY_HEAD_STATE.notEliminated;
    // return `${moment(isNot ? n?.createAt || '' : n?.updateAt || '').format(
    //   'YYYY-MM-DD HH:mm:ss',
    // )} ${n?.name || ''}：${n?.content || ''}`;
  };

  voiceCallBack = async () => {
    // let { voiceArr, faultList } = this.state;
    // if (cur?.id && faultList[cur.id] && voiceArr.indexOf(cur.id) === -1) {
    //   voiceArr.push(cur.id);
    // }
    // this.setState({
    //   voiceArr,
    // });
    //
    // let faultData = voiceArr.map(n => {
    //   return faultList[n];
    // });
    // const { globalProps } = this.props;
    //
    // await SlideInModal.show(
    //   {
    //     deptNum: globalProps.deptNum,
    //     changeFaultModal: this.changeFaultModal,
    //     data: faultData.reverse(),
    //     positionType: POSITION_TYPE.BOTTOM,
    //     duration: 1000,
    //   },
    //   FaultModal,
    // );
  };

  changeFaultModal = () => {
    SlideInModal.dismiss();
    // let { faultList, voiceArr } = this.state;
    // Object.keys(faultList).forEach(id => {
    //   if (voiceArr.indexOf(id) !== -1) {
    //     delete faultList[id];
    //   }
    // });
    // this.setState({ faultModal: !this.state.faultModal, faultList, voiceArr: [] });
  };

  getMainVisualMapData = (obj = {}) => {
    this.setState({
      amapBounds: obj?.bounds?.path || [],
    });
  };

  initData = async () => {
    const { menuCode = '' } = this.props;
    const { selectDeptObj = {} } = this.state;
    let deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
      ? 'all'
      : Object.keys(selectDeptObj)[0] || '';
    let deptRes = {},
      statusRes = {};
    statusRes = await currency?.getDeviceStatus({
      deptNums: Object.keys(selectDeptObj),
      menuCode,
    });
    deptRes = await currency?.getDeptList({
      deptNumList: Object.keys(selectDeptObj || {}),
      thirdClassList: [].concat(menuCode === DEPT_CODE_ENUM.StationMonitor ? ['SYZ01'] : [], [
        Object.values(statusRes[deptN] || {})?.sort((a, b) => a?.sort - b?.sort)[0]?.assetType,
      ]),
      menuCode,
      size: menuCode !== DEPT_CODE_ENUM.StationMonitor ? 10 : 1,
      currentPage: 1,
      modularCode: 'assetMatrix',
    });
    if (menuCode === DEPT_CODE_ENUM.StationMonitor) {
      await currency?.getDeptMenuTree(Object.keys(selectDeptObj)[0] || '');
    }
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
      size: 1000000,
    };
    let res = await getDeptHeaderAlertData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let alertObj = {},
        alertDeptObj = {};
      _.forEach(res?.alertInfoBodyList || {}, (s) => {
        alertObj[s?.id] = { ...(s || {}) };
        if (alertDeptObj[s?.deptNum]) alertDeptObj[s?.deptNum].push(s?.id);
        else alertDeptObj[s?.deptNum] = [s?.id];
      });
      this.setState({
        alertDeptObj,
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
    const { alertLoading, selectDeptObj = {} } = this.state;
    return (
      <div className={styles.centralizedControl_left_header}>
        {this.renderContent()}
        {!alertLoading ? (
          <Marquee
            modalInfo={modalInfo}
            modal={AlertModal}
            dataEnum={ALERT_SHOW_ENUM}
            ref={this.marqueeRef}
            selectDeptObj={selectDeptObj}
            {...this.props}
            {...this.state}
          />
        ) : (
          <div className={styles.alertSpin}>
            <Spin />
          </div>
        )}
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
                />
              </div>
            )}
          </div>
        </div>
        <div className={styles.centralizedControl_side}>
          <Side {...this.props} {...this.state} amapBounds={this.state.amapBounds} />
        </div>
      </>
    );
  };

  render() {
    if (this.state.spinLoading) {
      return this._onLoadingRender(false, true);
    }
    return (
      <div className={styles.centralizedControl} id="centralizedControl">
        <ThemeContext.Provider value={{ ...this.state, ...this.props }}>
          {this.renderSon()}
        </ThemeContext.Provider>
      </div>
    );
  }
}

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
  buttonPermissions: global?.configure?.buttonPermissions || [],
}))(CentralizedControl);
