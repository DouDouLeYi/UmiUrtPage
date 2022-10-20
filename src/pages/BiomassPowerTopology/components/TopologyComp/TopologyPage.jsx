import React, { Component, createRef } from 'react';
import styles from './index.less';
import message from '#/components/Message';
import WiringCom from './WiringCom';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { getDrawData, getInitDrawInfo } from '@/services/centralizedControl';
import { mockData } from './mockData';
import { Spin } from 'antd';
import TRDefault from '#/components/TRTheme/TRDefault';

export default class Topology extends Component {
  prefix = 'wiring';
  mqttList = 'wiringDiagram';
  mqttKey = [`${this.prefix}wiringDiagram`];
  draw = ''; // 一次接线图json
  receiveMqttMessage = false;
  mqttData = {};
  wiringRef = createRef();
  timeoutFlag = false;
  timer = null;

  constructor(props) {
    super(props);
    this.state = {
      spinLoading: false,
      errMessage: '',
      data: mockData,
    };
  }

  async componentDidMount() {
    // await this.onInit();
  }

  componentWillUnmount() {
    this.destroy();
  }

  onInit = async () => {
    await this.getDraw();
    await this.monitorMqtt();
    const {
      selectDeptObj = {
        '01003080': {
          deptNum: '01003080',
          deptName: '王庙瑞风风电场',
          projectType: '风电',
          deptType: 'C1',
          abbreviate: '王庙瑞风风电场',
          abbreviateCode: 'WMRF',
          region: '山东',
          fdczjCount: 34,
          companyNum: 'kaixuanziben',
          companyName: '开弦资本',
        },
      },
    } = this.props;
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
    });
  };

  destroy = () => {
    clearTimeout(this.timer);
    clearMqtt({ list: this.mqttList, prefix: this.prefix });
    mqttCentre.unsubscribeReconnect(`${this.prefix}Reconnect`);
  };

  monitorMqtt = () => {
    const {
      selectDeptObj = {
        '01003080': {
          deptNum: '01003080',
          deptName: '王庙瑞风风电场',
          projectType: '风电',
          deptType: 'C1',
          abbreviate: '王庙瑞风风电场',
          abbreviateCode: 'WMRF',
          region: '山东',
          fdczjCount: 34,
          companyNum: 'kaixuanziben',
          companyName: '开弦资本',
        },
      },
    } = this.props;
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
      //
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
    const {
      selectDeptObj = {
        '01003080': {
          deptNum: '01003080',
          deptName: '王庙瑞风风电场',
          projectType: '风电',
          deptType: 'C1',
          abbreviate: '王庙瑞风风电场',
          abbreviateCode: 'WMRF',
          region: '山东',
          fdczjCount: 34,
          companyNum: 'kaixuanziben',
          companyName: '开弦资本',
        },
      },
    } = this.props;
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
    const {
      optionPageInfo = {
        id: 2,
        deptNum: '01003080',
        deptViewType: 'WiringDiagram',
        deptViewName: '一次接线图',
        viewImageId: '740324b6c3e740c1bbb832648a87a355',
      },
    } = this.props;
    if (spinLoading)
      return (
        <div className={styles.spinLoading}>
          <Spin spinning />
        </div>
      );
    if (errMessage || !data?.draw) {
      return <TRDefault message={errMessage} type="error" />;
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
