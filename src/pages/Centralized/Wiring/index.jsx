import React, { createRef } from 'react';
import styles from './index.less';
import Control from '../components/ControlBox';
import { getConsoleConfigTree, getDrawData, getInitDrawInfo } from '@/services/centralized';
import message from '#/components/Message';
import { HttpCode } from '#/utils/contacts';
import controlMainBasePage from '@/base/controlMainBasePage';
import style from '../AirForce/index.less';
import { MQTT_TYPE_ENUM } from '../helper';
import { MQTT_TIMERS } from '@/pages/Centralized/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { mqttCentre } from '#/utils/mqttCentre';
// import NewWiringCom from '@/pages/Sugar/WiringCom';
import NewWiringCom from '@/components/Wiring';
const MQTT_ENUM = {
  MQTT_ENUM_WIRING: 'wiringDiagram',
};

export default class Wiring extends controlMainBasePage {
  _quad_ = 'wiring';
  isGetMqtt = false;
  _MQTT_LIST_ = [{ key: MQTT_ENUM.MQTT_ENUM_WIRING, value: '/wiringDiagram', side: 'web' }];
  draw = '';
  mqttData = {};
  timerMqtt = null;
  timeoutFlag = false;
  wiringRef = createRef();
  constructor(props) {
    super(props);
    this.state = {
      controlData: [],
      spinLoading: false,
      errMessage: '',
      first: true,
      data: {},
    };
  }

  async componentDidMount() {
    await this._onInit();
  }

  fdFun = (res, key = '') => {
    let cur = this.mqttData[key];
    if (cur) {
      (res?.data || []).forEach((item) => {
        cur.dataIds[item.assetNum] = {
          ...item,
          id: item?.assetNum,
          value: item?.val || '-',
        };
      });
      this.mqttData[key] = cur;
    } else {
      let obj = {};
      (res?.data || []).forEach((n) => {
        obj[n.assetNum] = {
          ...n,
          id: n?.assetNum,
          value: n?.val || '-',
        };
      });
      this.mqttData[key] = {
        ...(res?.data || []),
        dataIds: obj,
      };
    }
    if (this.timeoutFlag) {
      return;
    }
    this.timeoutFlag = true;
    this.timerMqtt = setTimeout(() => {
      if (Object.keys(this.mqttData).length) {
        Object.keys(this.mqttData).forEach((_key) => {
          this.getMqttData(
            Object.keys(this.mqttData[_key].dataIds).map((n) => {
              return this.mqttData[_key].dataIds[n];
            }),
            _key,
          );
        });
        this.timeoutFlag = false;
        this.mqttData = {};
        clearTimeout(this.timerMqtt);
      }
    }, MQTT_TIMERS);
  };

  _onInit = async () => {
    const { globalProps = {} } = this.props;
    await this.getData();
    await this.getDraw();
    await this.monitorMqtt();

    mqttCentre.subscribeReconnect(`${this._quad_}Reconnect`, async () => {
      this.isGetMqtt = false;
      let res;
      if (this.draw) {
        res = await getDrawData({
          deptId: this.props.deptId,
        });
        res.draw = this.draw;
      } else {
        res = await getInitDrawInfo({
          deptId: this.props.deptId,
          deptNum: globalProps.deptNum,
        });
        this.draw = res.draw;
      }
      if (res && res.statusCode === HttpCode.SUCCESS) {
        this.isGetMqtt = true;
        this.setState({
          data: res,
        });
      }
      this.props.handelSwitchStatus(true);
    });
  };

  monitorMqtt = () => {
    const { globalProps = {} } = this.props;
    clientMqtt({
      list: this._MQTT_LIST_,
      deptNum: globalProps.deptNum,
      callBack: this._clientMessage.bind(this),
      prefix: this._quad_,
    });
  };

  componentWillUnmount() {
    this._destory();
  }

  _destory = () => {
    clearTimeout(this.timer);
    clearTimeout(this.timerMqtt);
    clearMqtt({ list: this._MQTT_LIST_, prefix: this._quad_ });
    mqttCentre.unsubscribeReconnect(`${this._quad_}Reconnect`);
  };

  _clientMessage = (res, key = '') => {
    if (!this.isGetMqtt) return;
    try {
      if ([`${this._quad_}${MQTT_ENUM.MQTT_ENUM_WIRING}`].indexOf(key) >= 0) {
        this.fdFun(res, key);
      }
    } catch (e) {
      // console.log(e)
    }
  };

  getMqttData = (obj, key = '') => {
    if (key === `${this._quad_}${MQTT_TYPE_ENUM.DIAGRAM}` && !this.state.first) {
      this.wiringRef?.current?.renderIcon(obj);
    }
  };

  getDraw = async () => {
    const { globalProps = {} } = this.props;
    let res = await getInitDrawInfo({
      deptId: this.props.deptId,
      deptNum: globalProps.deptNum,
    });
    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.draw = res.draw;
      this.isGetMqtt = true;
      this.setState({
        data: res,
        errMessage: '',
      });
    } else {
      this.setState({
        errMessage: res?.message || '',
      });
      message.error(res?.message || '接口报错了');
    }
    this.setState({ spinLoading: false, first: false });
    this.props.handelSwitchStatus(true);
  };

  async getData() {
    this.setState({ spinLoading: true });
    this.props.handelSwitchStatus(false);
    const { globalProps = {} } = this.props;
    let res = await getConsoleConfigTree({
      code: 'DeptConsoleCode',
      deptNum: globalProps.deptNum || '',
      viewId: globalProps.id || '',
    });

    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.setState({
        controlData: res.dataList,
      });
    } else {
      this.setState({
        controlData: [],
        spinLoading: false,
      });
    }
  }

  render() {
    const { controlData, spinLoading, errMessage, data } = this.state;
    if (errMessage) {
      return this._onErrorRender(errMessage || '', true, true);
    }
    return (
      <div className={styles.canvasBox}>
        {controlData && controlData.length ? <Control controlData={controlData} /> : ''}

        {spinLoading ? (
          <div className={style.full_style}>{this._onLoadingRender(false, true)}</div>
        ) : (
          <NewWiringCom response={data} ref={this.wiringRef} getData={this.props.getData} />
        )}
      </div>
    );
  }
}
