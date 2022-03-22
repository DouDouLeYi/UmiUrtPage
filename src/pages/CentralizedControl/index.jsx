import React, { memo } from 'react';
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

class CentralizedControl extends TCentralizedControlBasePage {
  constructor(props) {
    super(props);
    this.state.alertObj = {};
    this.state.alertLoading = {};
    this.state.choice = true;
    this.state.comLoading = true;
  }

  componentDidMount() {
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
    mqttCentre.end();
    currency.destroy();
  }

  setChoice = bol => {
    this.setState({
      choice: bol,
    });
  };

  initData = async () => {
    const { menuCode = '' } = this.props;
    const { selectDeptObj = {}, showPageDeptObj = {} } = this.state;
    let deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
      ? 'all'
      : showPageDeptObj?.deptNum[0] || '';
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
      thirdClassList: Object.keys(statusRes[deptN] || {}),
      menuCode,
      size: 1,
      modularCode: 'assetMatrix',
    });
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
    const Son = memo(() => (
        <ComPage {...this.props} {...this.state} setChoice={this.setChoice.bind(this)} />
      )),
      SideSon = memo(() => <Side {...this.props} {...this.state} />);
    return (
      <>
        <div className={styles.centralizedControl_left}>
          {this.renderHeader()}
          <div className={styles.centralizedControl_left_container}>
            {this.state?.comLoading ? <SpinLoading /> : <Son />}
          </div>
        </div>
        <div className={styles.centralizedControl_side}>
          <SideSon />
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
}))(CentralizedControl);
