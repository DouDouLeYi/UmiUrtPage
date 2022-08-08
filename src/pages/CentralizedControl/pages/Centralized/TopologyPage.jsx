import React, { createRef } from 'react';
import styles from './style.less';
import message from '#/components/Message';
import WiringCom from '@/pages/Sugar/WiringCom';
import controlMainBasePage from '@/base/controlMainBasePage';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { MQTT_PREFIX_ENUM, MQTT_TOPIC_ENUM } from '@/pages/CentralizedControl/helper';
import { getDrawData, getInitDrawInfo } from '@/services/centralizedControl';

export default class Topology extends controlMainBasePage {
  prefix = 'wiring';
  mqttList = [MQTT_TOPIC_ENUM.wiringDiagram];
  mqttKey = [`${this.prefix}${MQTT_PREFIX_ENUM.ENUM_PREFIX_WIRING}`];
  draw = ''; // 一次接线图json
  receiveMqttMessage = false;
  mqttData = {};
  wiringRef = createRef();
  timeoutFlag = false;
  timer = null;

  constructor(props) {
    super(props);
    props.setChoice(false);
    this.state = {
      spinLoading: true,
      errMessage: '',
      data: {},
    };
  }

  async componentDidMount() {
    await this.onInit();
  }

  componentWillUnmount() {
    this.destroy();
  }

  onInit = async () => {
    await this.getDraw();
    await this.monitorMqtt();
    const { selectDeptObj = {} } = this.props;
    const deptInfo = Object.values(selectDeptObj)[0] || {};

    mqttCentre.subscribeReconnect(`${this.prefix}Reconnect`, async () => {
      this.receiveMqttMessage = false;
      let res;
      if (this.draw) {
        res = await getDrawData({
          deptNum: deptInfo?.deptNum || '',
        });
        res.draw = this.draw;
      } else {
        res = await getInitDrawInfo({
          deptNum: deptInfo?.deptNum || '',
        });
        this.draw = res.draw;
      }
      if (res && res.statusCode === HttpCode.SUCCESS) {
        this.receiveMqttMessage = true;
        this.setState({
          data: res,
        });
      }
      this.props.setChoice(false);
    });
  };

  destroy = () => {
    clearTimeout(this.timer);
    clearMqtt({ list: this.mqttList, prefix: this.prefix });
    mqttCentre.unsubscribeReconnect(`${this.prefix}Reconnect`);
  };

  monitorMqtt = () => {
    const { selectDeptObj = {} } = this.props;
    clientMqtt({
      list: this.mqttList,
      deptNum: Object.keys(selectDeptObj)[0] || '',
      callBack: this.clientMessage.bind(this),
      prefix: this.prefix,
    });
  };

  clientMessage = (res, key = '') => {
    if (!this.receiveMqttMessage) return;
    try {
      if (this.mqttKey.includes(key)) {
        this.updateDraw(res, key);
      }
    } catch (e) {
      // console.log(e)
    }
  };

  updateDraw = (res, key = '') => {
    (res || []).forEach((item) => {
      this.mqttData[item.id] = {
        ...item,
        value: item?.value || '-',
      };
    });
    if (this.timeoutFlag) {
      return;
    }
    this.timeoutFlag = true;
    this.timer = setTimeout(() => {
      if (Object.keys(this.mqttData).length) {
        this.wiringRef?.current?.renderIcon(Object.values(this.mqttData || {}));
        this.timeoutFlag = false;
        this.mqttData = {};
        clearTimeout(this.timer);
      }
    }, 1000);
  };

  getDraw = async () => {
    const { selectDeptObj = {} } = this.props;
    const deptInfo = Object.values(selectDeptObj)[0] || {};

    let res = await getInitDrawInfo({
      deptNum: deptInfo?.deptNum || '',
    });
    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.draw = res?.draw || '{}';
      this.receiveMqttMessage = true;
      this.setState({
        data: res,
        spinLoading: false,
      });
    } else {
      this.setState({
        errMessage: res?.message || '',
        spinLoading: false,
      });
      message.error(res?.message || '接口报错了');
    }
    this.props.setChoice(true);
  };

  render() {
    const { spinLoading, errMessage, data } = this.state;
    const { optionPageInfo } = this.props;
    if (spinLoading)
      return <div className={styles.spinLoading}>{this.renderLoading(false, false)}</div>;
    if (errMessage || !data?.draw) {
      return this._onErrorRender(errMessage || '', true, true, errMessage || '暂无数据');
    }
    return (
      <div className={styles.container}>
        <WiringCom
          response={data}
          ref={this.wiringRef}
          globalData={{ deptNum: optionPageInfo.deptNum }}
        />
      </div>
    );
  }
}
