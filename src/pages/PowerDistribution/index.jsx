import React, { createRef } from 'react';
import styles from './index.less';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { Tooltip, Spin, Empty, Select } from 'antd';
import { getInitDrawInfo } from '@/services/index';
import controlMainBasePage from '@/base/controlMainBasePage';
import { connect } from 'dva';
import WiringCom from '@/components/Wiring';
import { HomeButton, TimeWithWeather } from '#/components/HeaderWithHome';
// import NewWiringCom from '@/pages/Sugar/WiringCom';
const { Option } = Select,
  MQTT_LIST = [{ key: '', value: '', side: '', mqttType: 'power' }],
  prefix = 'power';

@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
  initGlobalData: global?.configure.initGlobalData || {},
}))
class Tr_topology extends controlMainBasePage {
  wiringRef = createRef();
  state = {
    tipVisible: false,
    nodeX: 0,
    nodeY: 0,
    tipName: '',
    ifLoading: false,
    ifEmpty: false,
    main_select: [],
    deptId: '',
    deptNum: '',
    data: {},
  };
  componentDidMount() {
    super.componentDidMount();
    mqttCentre.connect();
    this.onInit();
  }

  onInit = async () => {
    await this._onGetStation(() => {
      if (this.state.deptList.length > 0) {
        let deptId = this.state.selectDeptId ? this.state.selectDeptId : '';
        let deptNum = this.state.selectDeptList[0] ? this.state.selectDeptList[0] : '';

        this.__onListenerRegion__();
        this.setState(
          {
            deptId,
            deptNum,
            main_select: [this.state.deptList[0]],
          },
          () => {
            this._getDeviceStatusCount();
          },
        );
      }
    }, this.props.menuCode || '');
  };

  // mqtt监听
  mqttClient = () => {
    clientMqtt({
      list: MQTT_LIST,
      deptNum: '',
      deptId: this.state.deptId.toString(),
      prefix: prefix,
      callBack: this._clientMessage.bind(this),
    });
  };

  // 取消监听
  mqttClear = () => {
    clearMqtt({
      list: MQTT_LIST,
      deptId: this.state.deptId.toString(),
      prefix: prefix,
    });
  };

  // 菜单切换
  _onChangeRegion = (deptId = 0, deptNum = '') => {
    if (deptId && deptNum) {
      this.mqttClear();
      this.setState(
        {
          deptId,
          deptNum,
          main_select: this.state.deptList?.filter(
            (_d) => _d?.deptId === deptId && _d?.deptNum === deptNum,
          ),
        },
        () => {
          this._getDeviceStatusCount('change');
        },
      );
    }
  };

  async _getDeviceStatusCount(type = '') {
    // 真厂数据
    let { deptId, deptNum } = this.state;
    this.setState({
      ifLoading: true,
    });
    let response = await getInitDrawInfo({
      deptId,
      deptNum,
    });
    if (response && response.statusCode === HttpCode.SUCCESS && response.draw) {
      this.setState({
        ifLoading: false,
        ifEmpty: false,
        data: response,
      });
      if (type) {
        this.wiringRef?.current?.updateCanvas(response);
        // this.wiringRef?.current?.createCanvas(response);
      }
    } else {
      this.setState({
        ifLoading: false,
        ifEmpty: true,
      });
    }
  }

  // 接收mqtt数据
  _clientMessage(message) {
    this.wiringRef?.current?.renderIcon(message);
  }

  _MenuByCode() {
    let { main_select } = this.state;
    if (main_select) {
      return main_select.map((item) => {
        return (
          <Option value={item.deptId} key={item.deptId}>
            {item?.deptName || ''}
          </Option>
        );
      });
    }
  }

  _onCascaderChange_(e) {
    this._getDeviceStatusCount(e);
  }

  componentWillUnmount() {
    super.componentWillUnmount();
    this.mqttClear();
    //断开mqtt链接
    mqttCentre.end();
  }

  _renderHeader() {
    const { deptList } = this.state;
    const { hasHomeButton } = this.props.initGlobalData?.homeConfig || {};
    if (deptList.length === 1) {
      return (
        <div style={{ display: 'flex' }}>
          {hasHomeButton && <HomeButton style={{ marginRight: '6px' }} />}
          <TimeWithWeather stationInfo={deptList?.[0]} />
        </div>
      );
    }
    return this._onTopologyRender({ headStyle: { background: '#202225' } });
  }

  render() {
    let {
      tipVisible,
      nodeX,
      nodeY,
      tipName,
      ifLoading,
      ifEmpty,
      main_select,
      deptList = [],
      spinLoding,
      errorMsg = '',
      data = {},
    } = this.state;
    let defaultValue = '';
    if (main_select && main_select.length > 0) {
      defaultValue = main_select[0].deptId;
    }
    if (this._isSpinLoading_ || spinLoding) {
      return this._onLoadingRender();
    }
    if (deptList.length === 0) {
      return this._onEmptyRender();
    }
    if (errorMsg.length > 0) {
      return this._onErrorRender();
    }
    return (
      <div className={styles.page}>
        {this._renderHeader()}
        {/* 鼠标滑过轻提示 */}
        <div style={{ left: nodeX + 'px', top: nodeY + 'px' }} className={styles.tip}>
          <Tooltip title={tipName} visible={tipVisible} />
        </div>
        {ifLoading ? (
          <div className={styles.loading}>
            <Spin />
          </div>
        ) : null}
        {ifEmpty ? (
          <Empty style={{ margin: 'auto' }} />
        ) : (
          <div className={styles.full}>
            {data?.statusCode ? <WiringCom response={data} ref={this.wiringRef} /> : null}
            {/* {data?.statusCode ? <NewWiringCom response={data} ref={this.wiringRef} /> : null} */}
            <div className={styles.main_select}>
              {
                <Select
                  defaultValue={defaultValue}
                  onSelect={this._onCascaderChange_.bind(this)}
                  key={defaultValue}
                  dropdownMatchSelectWidth={false}
                >
                  {this._MenuByCode.call(this)}
                </Select>
              }
            </div>
          </div>
        )}
      </div>
    );
  }
}

export default Tr_topology;
