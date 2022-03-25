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
  modularCodeModal,
  selectDeptMenuCodeModal,
} from './helper';
import emitter from '#/utils/events';
import SlideInModal from '@/pages/Centralized/components/SlideIn'; //, { POSITION_TYPE }
// import FaultModal from '@/pages/Centralized/components/FaultModal';
// import { SECONDARY_HEAD_STATE } from '@/pages/Centralized/AirForce/components/EventFlow/Record/helper';
// import moment from 'moment';

class CentralizedControl extends TCentralizedControlBasePage {
  constructor(props) {
    super(props);
    this.state.alertObj = {};
    this.state.alertLoading = {};
    this.state.comLoading = true;
    this.state.amapBounds = [];
    this.state.voiceArr = [{ text: '', id: 0 }];
  }

  componentDidMount() {
    // if (String(this.props.userMobile) !== '13269424998') {
    //   // 故障弹框 参数 -> params 组件
    //   voice.setCallBack(this.voiceCallBack);
    //   voice.add(voiceArr, { faultData: faultData.reverse() });
    // }
    emitter.on('visualMapData', this.getMainVisualMapData.bind(this));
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
    voice.destory();
    SlideInModal.dismiss(true);
    emitter.on('visualMapData', this.getMainVisualMapData.bind(this));
    mqttCentre.end();
    currency.destroy();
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
    if (menuCode === DEPT_CODE_ENUM.StationMonitor) {
      await currency?.getDeptMenuTree(Object.keys(selectDeptObj)[0] || '');
    }
    statusRes = await currency?.getDeviceStatus({
      deptNums: Object.keys(selectDeptObj),
      modularCode:
        modularCodeModal.assetStatus[menuCode] || modularCodeModal.assetStatus.StationMonitor,
    });
    deptRes = await currency?.getDeptList({
      deptNumList: Object.keys(selectDeptObj || {}),
      thirdClassList: [
        Object.values(statusRes[deptN] || {})?.sort((a, b) => a?.sort - b?.sort)[0]?.assetType,
      ],
      menuCode,
      size: 1,
      modularCode: 'assetMatrix',
    });
    this.setOptionChoice(true);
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
      _.forEach(res?.alertInfoBodyList || {}, s => {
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
    const ComPage =
      pageViewCodeModal[menuCode][this.state.optionPageInfo?.deptViewType] ||
      pageViewCodeModal.StationMonitor.DeptView;
    return (
      <>
        <div className={styles.centralizedControl_left}>
          {this.renderHeader()}
          <div className={styles.centralizedControl_left_container}>
            {this.state?.comLoading ? (
              <SpinLoading />
            ) : (
              <ComPage
                {...this.props}
                {...this.state}
                setChoice={this.setOptionChoice.bind(this)}
              />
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
      <div className={styles.centralizedControl}>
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
