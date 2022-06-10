import React from 'react';
import styles from './index.less';
import ViewPages from './ViewPages';
import _ from 'lodash';
import Side from './Side';
import CenSide from '@/pages/Centralized/components/Sider';
import TControlMainBasePage from '@/base/TControlMainBasePage';
import { connect } from 'dva';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { OPTION_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import { stationInformation } from '@/services/centralized';
import {
  clientMqtt,
  MAIN_DEPT_SWITCH_ENUM,
  STATIONTYPE_ENUM,
  ENUM_OPERATE_CODE,
} from '@/pages/helper';
import { getDeptHeaderAlertData } from '@/services/monitoring';
import message from '#/components/Message';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import Marquee from '@/components/Marquee';
import AlertModal from '@/components/AlertModal';
import { Spin } from 'antd';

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
  ],
  prefix = 'photovoltaicMain';
@connect(({ PhotovoltaicTV, global }) => ({
  PhotovoltaicTV,
  menuCode: global?.configure?.menuCode || '',
}))
class PhotovoltaicPV extends TControlMainBasePage {
  viewPagesRef = React.createRef();
  sideRef = React.createRef();
  cebSideRef = React.createRef();
  marqueeRef = React.createRef();

  constructor(props) {
    super(props);
    this.state.alertDeptObj = [];
    this.state.alertObj = new window.Map();
    this.state.alertLoading = true;
    this.state.optionPageType = ENUM_OPERATE_CODE.OPERATE_PHOTOVOLTAIC;
    this.state.projectType = '光伏';
    this.state.activeDept = {};
    this.state.viewId = 1;
  }

  componentWillUnmount() {
    mqttCentre.end();
  }

  componentDidMount() {
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData', //dva存入场站类型
      payload: {
        stationType: STATIONTYPE_ENUM.PHOTOVOLTAICPV, //光伏
      },
    });
    mqttCentre.connect();
    this.onInit('all');
  }

  // models存储场信息
  _dispathDeptData = (obj = {}) => {
    this.props.dispatch({
      type: 'PhotovoltaicTV/onChangeData',
      payload: {
        deptNum: obj?.deptNum || '',
        disPlay: obj?.deptNum || '',
        deptId: obj?.deptId || 0,
        checkDeptList: obj?.checkDeptList || [],
      },
    });
  };

  // 初始化
  onInit = (deptNum = '') => {
    this._onInite(
      async () => {
        await this.getAlertList();
        await this.monitorMqtt();
      },
      {
        deptResUrl: '',
        deptOptionTabIndex: 0,
        deptSwitchType: MAIN_DEPT_SWITCH_ENUM.ENUM_SEARCH,
        type: deptNum !== 'all' ? '' : 'all',
        isShowSwitchTabs: false,
        deptNum,
        checkType: 'radio',
        isReset: true,
      },
    );
  };

  monitorMqtt = () => {
    clientMqtt({
      list: [MQTT_ENUM.ENUM_MAIN_HEADER_ALERT],
      callBack: (res) =>
        this.marqueeRef?.current?.mqttMessage && this.marqueeRef?.current?.mqttMessage(res),
      prefix,
    });
  };

  // 头部告警列表
  getAlertList = async () => {
    const { checkDeptList } = this.state;
    let params = {
      deptNums: checkDeptList || [],
    };
    let res = await getDeptHeaderAlertData(
      '/pv-control/alert/list/dept/asset/warning/message',
      params,
    );
    if (res?.statusCode === HttpCode.SUCCESS) {
      let alertObj = new window.Map();
      Object.keys(res?.data || {}).map((_t) => {
        const deptSlide = res?.data[_t] || {};
        (deptSlide?.list || []).map((_s) => {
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

  // 单个设备
  equipmentData = async (obj = {}) => {
    const { slide = {} } = obj;
    const { optionPageType, activeDept } = this.state;
    let _param = {
        ...obj,
        deptViewType: JSON.stringify(slide) === '{}' ? optionPageType : OPTION_ENUM.ENUM_EQUIPMENT,
      },
      isActive = slide?.assetInfo?.assetNum !== activeDept?.assetInfo?.assetNum;
    let _projectType =
      slide?.assetInfo?.assetType === 'G' ? '风电' : obj?.deptInfo?.info?.projectType || '光伏';
    this.setState({
      projectType: _projectType,
      activeDept: isActive ? slide : {},
    });
    if (slide?.assetInfo?.assetType === 'G' || obj?.deptInfo?.info?.projectType === '风电') {
      let res = await stationInformation(
        slide?.assetInfo?.deptNum || obj?.deptInfo?.info?.deptNum || '',
      );
      this.setState({
        viewId: res?.dataList?.filter((_d) => _d?.deptViewType === 'DeptFanView')[0]?.id || 1,
      });
      await this.cebSideRef?.current?.updateStatus(
        slide?.assetInfo?.assetNum
          ? {
              operateKey: 'DeptView',
              deviceKey: 'equipmentFan',
              fanId: slide?.assetInfo?.assetNum || '',
            }
          : {},
      );
    } else {
      this.sideRef?.current?._upDataOption(_param);
    }
  };

  _upDataPage = (obj = {}) => {
    this.setState({
      projectType: this.state.deptInfo?.projectType || '',
      activeDept: {},
    });
    this.setState(
      {
        alertLoading: true,
      },
      () => {
        this.getAlertList();
      },
    );
    this.sideRef?.current?._onInit();
    this.cebSideRef?.current?._onInit();
    this.viewPagesRef?.current[obj?.deptViewType]?.current?._onInit();
    this.viewPagesRef?.current[obj?.deptViewType]?.current?._upData &&
      this.viewPagesRef?.current[obj?.deptViewType]?.current?._upData();
  };

  render() {
    let {
      optionPageType,
      optionPageInfo,
      deptOptionTabs,
      deptInfo,
      errorMsg,
      spinLoding,
      deptList = [],
      checkDeptList = [],
      isChoice,
      alertLoading,
      alertObj,
      projectType = '',
      activeDept = {},
      viewId,
    } = this.state;
    if (spinLoding) {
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
      <div className={`${styles.photovoltaicContainer}`} id="photovoltaicContainer">
        <div className={`${styles.photovoltaicContainer_left} ${styles.photovoltaicContainer_box}`}>
          {optionPageType ? (
            <div className={styles.photovoltaicContainer_left_header}>
              <div className={styles.plh_switch}>{this.renderContent()}</div>
              <div className={styles.plh_marquee}>
                {!alertLoading ? (
                  <Marquee
                    data={alertObj}
                    modalInfo={modalInfo}
                    modal={AlertModal}
                    dataEnum={ALERT_SHOW_ENUM}
                    ref={this.marqueeRef}
                    requestObj={{
                      type: '/pv-control/alert/system/alert/type',
                      info: '/pv-control/alert/info',
                      edit: '/pv-control/alert/batch/edit',
                      export: '/pv-control/alert/export',
                    }}
                    buttonPermissions={{
                      success: 'PvControlAlertConfirmed',
                      clear: 'PvControlAlertDelete',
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
          {optionPageType && checkDeptList?.length ? (
            <ViewPages
              ref={this.viewPagesRef}
              deptInfo={deptInfo}
              optionPageType={optionPageType}
              optionPageInfo={optionPageInfo}
              deptOptionTabs={deptOptionTabs}
              checkDeptList={checkDeptList}
              deptList={deptList}
              isChoice={isChoice}
              setOptionChoice={this.setOptionChoice.bind(this)}
              equipmentData={_.throttle(this.equipmentData.bind(this), 800)}
            />
          ) : null}
        </div>
        {optionPageType && checkDeptList?.length && projectType !== '风电' ? (
          <Side
            ref={this.sideRef}
            checkDeptList={checkDeptList}
            optionPageType={optionPageType}
            deptInfo={deptInfo}
            deptList={deptList}
          />
        ) : null}
        {optionPageType && checkDeptList?.length && projectType === '风电' ? (
          <CenSide
            refSource={'diagramInformation'}
            ref={this.cebSideRef}
            pageOperate={'DeptView'}
            isNoInit={!(checkDeptList?.length === 1)}
            isGetData={deptInfo?.projectType}
            globalProps={{
              deptNum: deptInfo?.deptNum || activeDept?.assetInfo?.deptNum || '',
              assetNum: activeDept?.assetInfo?.assetNum || '',
              id: viewId,
              deptViewType: optionPageType,
            }}
            qid={deptInfo?.deptId || 0}
          />
        ) : null}
      </div>
    );
  }
}

export default PhotovoltaicPV;
