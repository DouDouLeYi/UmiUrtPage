import React from 'react';
import DeviceInfo from './components/DeviceInfo/index.jsx';
import AMaps from './AMaps.js';
import style from './index.less';
import _ from 'lodash';
import Control from '../components/ControlBox';
import { getConsoleConfigTree, getMatrixData } from '@/services/centralized';
import { HttpCode } from '#/utils/contacts';
import { connect } from 'dva';
import controlMainBasePage from '@/base/controlMainBasePage';
import message from '#/components/Message';
import {
  EVENT_CONTROL_ENUM,
  EVENT_ENUM,
  STATIC_PARAMS,
  AMapLoad,
  MQTT_TIMERS,
  shpd,
} from '@/pages/Centralized/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { MQTT_ENUM } from './helper';
import moment from 'moment';
import emitter from '#/utils/events';
import { ImageRes } from '@/assets/img/control/index';
import { mqttCentre } from '#/utils/mqttCentre';
const paramsCode = 'DeptConsoleCode';
import { Empty, Button } from 'antd';

let Map = null;
try {
  Map = AMap?.Map;
} catch (e) {
  // console.log(Map)
}

const iteratorInfo = (kobe, type) => {
  if (!type?.length) return;
  kobe[type] ? (kobe[type] = kobe[type] + 1) : (kobe[type] = 1);
};

@connect(
  ({ centralized, airforce }) => ({
    centralized,
    airforce,
    deptNum: centralized?.deptNum,
    deptId: centralized?.deptId,
  }),
  null,
  null,
  { forwardRef: true },
)
export default class AMapCom extends controlMainBasePage {
  map = null;
  zoom = 0;
  _quad_ = 'AirForce';
  isReceiveMQTT = false;
  fanMqttData = {}; // 风机推动数据
  fanRunning = false;
  fanTime = null;

  eventMqttData = []; // 风机推送事件
  eventRunning = false;
  eventTime = false;

  _MQTT_LIST_ = [
    { key: MQTT_ENUM.MQTT_ENUM_INDEXFANMESSAGE, value: '/indexFanMessage', side: 'web' },
    { key: MQTT_ENUM.MQTT_ENUM_STATUS, value: '/status', side: 'web' },
    { key: MQTT_ENUM.MQTT_ENUM_EVENT, value: '/event', side: '' },
    { key: MQTT_ENUM.MQTT_ENUM_EVENTSCHEDULE, value: '/event/schedule', side: '' },
  ];
  __AMapData__ = []; //地图数据
  constructor(props) {
    super(props);
    this.DeviceInfoRef = React.createRef();
    // this.OverViewRef = React.createRef();
    this.state.controlData = [];
    this.state.spinLoding = true;
    this.state.selectData = [];
    // this.state.aMapCenter = {};
    this.state.isOverView = false;
    this.state.isDeviceInfo = false;
    // this.state.aMapBounds = [];
  }

  async componentDidMount() {
    if (!Map) return;
    await this._onInit();
  }

  _onInit = async () => {
    await this._destroy();
    await this.getData();
    await this.monitorMqtt();

    mqttCentre.subscribeReconnect(`${this._quad_}Reconnect`, async () => {
      this.isReceiveMQTT = true;
      const { deptNum, globalProps } = this.props;
      let params = {
        code: paramsCode,
        deptNum: deptNum || '',
        viewId: globalProps?.id || '',
      };
      let res = await getMatrixData(params);
      if (res && res.statusCode === HttpCode.SUCCESS) {
        this.isReceiveMQTT = false;
        const { control, AMapDataNameList, device } = this.onHandleDate(res.data);
        await this.props.dispatch({
          type: 'airforce/getAMapList',
          AMapData: device || {},
        });
        emitter.emit('DeviceInfoAMapData', [...(res?.data || [])]);
        shpd._onChangeData({ AirForceList: AMapDataNameList || {} });
        this.__AMapData__ = [...(res.data || [])];
        _.map(res?.data || [], (slide, i) => {
          AMaps._setMarkerLabels(slide, i);
          emitter.emit('overViewAMap', { ...slide, assetNum: slide?.deviceData?.assetNum || '' });
        });
        await AMaps.setMarkerData([...(res?.data || [])]);
        (await AMaps.__cluster__) && AMaps.__cluster__?.refresh();
        await this.calculationFun(control);
      }
    });
  };

  monitorMqtt = () => {
    clientMqtt({
      list: this._MQTT_LIST_,
      deptNum: this.props.deptNum,
      callBack: this._clientMessage.bind(this),
      prefix: this._quad_,
    });
  };

  _clientMessage = (res, key = '') => {
    if (this.isReceiveMQTT) return;
    try {
      if (
        [
          `${this._quad_}${MQTT_ENUM.MQTT_ENUM_INDEXFANMESSAGE}`,
          `${this._quad_}${MQTT_ENUM.MQTT_ENUM_STATUS}`,
        ].indexOf(key) >= 0
      ) {
        _.map(res?.data || [], (_d) => {
          this.fanMqttData[`${_d?.assetNum}${_d?.code}`] = { ..._d };
        });
        if (this.fanRunning) {
          return;
        }
        this.fanRunning = true;

        this.fanTime = setTimeout(() => {
          this.getMqttData([...Object.values(this.fanMqttData)]);
          this.fanRunning = false;
          this.fanMqttData = {};
          clearTimeout(this.fanTime);
          this.fanTime = null;
        }, MQTT_TIMERS);
      } else if ([`${this._quad_}${MQTT_ENUM.MQTT_ENUM_EVENT}`].indexOf(key) >= 0) {
        _.map(res?.data || [], (_d) => {
          if (_d?.deviceType === STATIC_PARAMS.STATIC_GENERATE) {
            this.eventMqttData.push({ ..._d });
          }
        });

        if (this.eventRunning) {
          return;
        }
        this.eventRunning = true;

        this.eventTime = setTimeout(() => {
          this.getSingleMqttData([...this.eventMqttData]);
          this.eventRunning = false;
          this.eventMqttData = [];
          clearTimeout(this.eventTime);
          this.eventTime = null;
        }, MQTT_TIMERS * 3);
      } else if ([`${this._quad_}${MQTT_ENUM.MQTT_ENUM_EVENTSCHEDULE}`].indexOf(key) >= 0) {
        this.getScheduleMqttData(res);
      }
    } catch (e) {
      // console.log(e)
    }
  };

  getScheduleMqttData = (obj) => {
    AMaps._getScheduleMqttData(obj || {});
  };

  getSingleMqttData = async (obj) => {
    let _device = this.onHandleDate(this.__AMapData__)?.device || {};
    _.forEach(obj || [], (item) => {
      const { deviceData = {} } = _device?.allData[item?.assetNum] || {};
      if (!Object.keys(deviceData)?.length) return;
      const { eventInfo = [] } = deviceData;
      let _eventInfo = new window.Map();
      _.map(eventInfo || [], (_t) => {
        _eventInfo.set(_t?.id, { ..._t });
      });
      if (eventInfo?.length) {
        let _slide = _eventInfo.get(item?.id);
        if (_slide && _slide?.assetNum === item?.assetNum) {
          if (item?.eventState !== _slide?.eventState) {
            _eventInfo.delete(_slide?.id);
          }
        } else {
          _eventInfo.set(item?.id, { ...item });
        }
      } else {
        _eventInfo.set(item?.id, { ...item });
      }
      let newEventInfo = [..._eventInfo.values()].sort(
        (a, b) => moment(b?.createAt) - moment(a?.createAt),
      );
      let xdyx = newEventInfo.some((_t) => _t?.eventType === EVENT_ENUM.ENUM_XDYX);
      let _newItem = {
        ..._device.allData[item?.assetNum],
        deviceData: { ...(deviceData || {}), eventInfo: [...newEventInfo] },
        xdyx,
      };
      _device.allData[item?.assetNum] = _newItem;

      AMaps._getSingleMqttData(_newItem || {});
    });
    this.__AMapData__ = [...Object.values(_device?.allData)];
    const { control, device } = this.onHandleDate(this.__AMapData__);
    this.props.dispatch({
      type: 'airforce/getAMapList',
      AMapData: device || {},
    });
    this.calculationFun(control);
  };

  getMqttData = async (data) => {
    if (this.__AMapData__.length === 0) {
      return;
    }
    let dataObj = {};
    _.forEach(data || [], (f) => {
      if (f?.assetNum && f?.code) {
        let tem = {};
        tem[f.code] = f.val;
        dataObj[f.assetNum] = { ...f, ...(dataObj[f.assetNum] || {}), ...tem };
      }
    });
    this.__AMapData__ = this.__AMapData__.map((device) => {
      let temp = {};
      if (dataObj[device?.deviceData?.assetNum]) {
        let tt = dataObj[device?.deviceData?.assetNum];
        temp.deviceData = { ...device.deviceData, ...tt };
      }
      return { ...device, ...temp };
    });
    const { control, device } = this.onHandleDate(this.__AMapData__);
    await this.props.dispatch({
      type: 'airforce/getAMapList',
      AMapData: device || {},
    });
    AMaps._getMqttData(data || []);
    _.forEach(data || [], (f) => {
      if (f?.code === 'state') {
        emitter.emit('overViewAMap', { ...f });
      }
    });
    this.DeviceInfoRef?.current?.handelReset();
    this.calculationFun(control);
  };

  async _onInitMap(type = '') {
    this.map && this.map.clearMap();
    this.map = null;
    if (type) {
      this.ControlRef?.handelReset();
    }
    this.map = await AMaps._onInit(this.__AMapData__, !!this.state.selectData?.length, Map, {
      ...this.props,
      sendCenter: this.sendCenter,
      sendZoom: this.sendZoom,
      resetType: type,
    });
  }

  async getData() {
    this.isReceiveMQTT = true;
    const { deptNum, globalProps, handelSwitchStatus } = this.props;
    handelSwitchStatus(false);
    let res = await getConsoleConfigTree({
      code: paramsCode,
      deptNum: deptNum || '',
      viewId: globalProps?.id || '',
    });
    if (res && res.statusCode === HttpCode.SUCCESS) {
      let isLeng = res?.dataList?.length ? true : false;
      this.setState({
        controlData: res.dataList,
        spinLoding: isLeng,
      });
      if (!res?.dataList?.length) {
        this.props.getData(false);
        this.isReceiveMQTT = false;
        this.setState({
          isDeviceInfo: isLeng,
        });
        emitter.emit('setReveal', {});
        this.props.dispatch({
          type: 'airforce/onChangeData',
          payload: { AMapData: null },
          successCallback: () => {
            this.__AMapData__ = [];
            AMaps._onDestroy();
            this.map && this.map.destroy();
            this.map = null;
          },
        });
      }
    } else {
      message.error(res?.message || '接口报错');
      this.setState({
        controlData: [],
      });
    }
  }

  async onFetchAMapData() {
    const { deptNum, globalProps, handelSwitchStatus } = this.props;
    let params = {
      code: paramsCode,
      deptNum: deptNum || '',
      viewId: globalProps?.id || '',
    };
    let res = await getMatrixData(params);
    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.isReceiveMQTT = false;
      const { control, device, AMapDataNameList } = this.onHandleDate(res.data);
      shpd._onChangeData({ AirForceList: AMapDataNameList || {} });
      this.props.dispatch({
        type: 'airforce/onChangeData',
        payload: { AMapData: device },
        successCallback: () => {
          this.__AMapData__ = [...(res.data || [])];
          this.setState(
            {
              isDeviceInfo: true,
              spinLoding: false,
            },
            () => {
              this.calculationFun(control);
            },
          );
        },
      });
    } else {
      this.__AMapData__ = [];
      this.isReceiveMQTT = false;
      this.setState({
        spinLoding: false,
        isDeviceInfo: true,
      });
    }
    handelSwitchStatus(true);
  }

  calculationFun = (control) => {
    this.ControlRef && this.ControlRef?.handelControlNum(control);
  };
  onHandleDate = (data) => {
    let kgb = {};
    let dataObj = {};
    let headArr = [];
    let dataG = {};
    let limitData = {};
    let limitArray = [];
    let AMapDataNameList = {};
    _.forEach(data, (node) => {
      const { deviceData = {}, type = '', modelInfo = [] } = node;
      headArr.length === 0 &&
        (headArr = [
          { key: 'realState', name: '运行状态', status: 'state', sort: 1.5 },
          ...modelInfo,
        ].sort((a, b) => a.sort - b.sort));
      const { eventInfo = [] } = deviceData;
      let xdyx = eventInfo.some((_t) => _t?.eventType === EVENT_ENUM.ENUM_XDYX);
      deviceData.assetNum && (dataObj[`${deviceData.assetNum}`] = { ...node, xdyx });
      deviceData.assetNum &&
        type === STATIC_PARAMS.STATIC_G &&
        (dataG[`${deviceData.assetNum}`] = { ...deviceData, type: type, xdyx });
      deviceData.assetNum &&
        (AMapDataNameList[deviceData?.assetNum] = {
          name: deviceData?.name || '',
          type: type || '',
          assetNum: deviceData.assetNum,
          xdyx,
        });
      iteratorInfo(kgb, type);
      let limitArr = eventInfo.filter((_t) => _t?.eventType === STATIC_PARAMS.STATIC_LIMITRUN);
      if (limitArr?.length) {
        limitArray.push({ ...deviceData, type: type, xdyx });
      }
      limitArray.sort((a, b) => {
        return (
          b?.eventInfo.filter((_t) => _t?.eventType === STATIC_PARAMS.STATIC_LIMITRUN)[0]
            ?.createAt -
          a?.eventInfo.filter((_t) => _t?.eventType === STATIC_PARAMS.STATIC_LIMITRUN)[0]?.createAt
        );
      });
      _.map(limitArray || [], (_l) => {
        limitData[_l?.assetNum] = { ..._l };
      });

      _.forEach(eventInfo, (info) => {
        const { eventType = '', deviceType = '' } = info;
        iteratorInfo(kgb, EVENT_CONTROL_ENUM[eventType]);
        iteratorInfo(kgb, `${deviceType}${eventType}`);
      });
    });
    return {
      control: kgb,
      device: { allData: dataObj, headArr: headArr, data: dataG, limitData },
      AMapDataNameList,
    };
  };

  sendZoom = async (zoom, type) => {
    let newIsOverView;
    if (type === 'init') {
      this.zoom = zoom;
    }
    if (zoom > this.zoom) {
      newIsOverView = true;
      this.setState({
        isOverView: true,
      });
    } else {
      newIsOverView = false;
      this.setState({
        isOverView: false,
      });
    }
    await this.props.changeOverView({
      isOverView: newIsOverView,
      AMap: this.map,
    });
    await this.props.setAMapData({
      data: this.__AMapData__,
    });
  };

  async componentWillUnmount() {
    await this._destroy();
  }

  _destroy = async () => {
    this.setState({
      isDeviceInfo: false,
    });
    this.map && this.map.clearMap();
    await AMaps._onDestroy();
    this.map && this.map.destroy();
    this.map = null;
    this.__AMapData__ = [];
    clearMqtt({ list: this._MQTT_LIST_, prefix: this._quad_ });
    mqttCentre.unsubscribeReconnect(`${this._quad_}Reconnect`);
  };

  handelSelectData = (arr, bool) => {
    if (!(arr?.length || arr[0]?.children?.length)) {
      this.setState({
        spinLoding: false,
      });
      this.props.handelSwitchStatus(false);
      return;
    }
    this.setState(
      {
        selectData: arr,
      },
      async () => {
        let mapDom = document.querySelector('#myMap');
        !this.__AMapData__?.length && bool && (await this.onFetchAMapData());
        !this.map && this.__AMapData__?.length && mapDom && (await this._onInitMap());
        this.__AMapData__?.length && this.map && AMaps._getSelectData(arr);
      },
    );
  };

  // sendLnglat = (lnglat, bool) => {
  //   AMaps._sendLnglat(lnglat);
  //   if(bool){
  //     return;
  //   }
  //   this.OverViewRef?.current?.ovSetBounds(this.map && this.map?.getBounds());
  // }

  sendCenter = (center, bounds) => {
    // this.setState({
    //   aMapCenter: center,
    //   aMapBounds: bounds
    // });
    this.props.getAMapInfo({
      aMapCenter: center,
      aMapBounds: bounds,
    });
  };

  onInitControl(that) {
    this.ControlRef = that;
  }

  AMapRefresh = async (amap = null) => {
    if (amap) {
      Map = amap?.Map;
      await this._onInit();
      // 通知overView
      emitter.emit('OverViewRefreshAMap', Map);
    }
  };

  render() {
    const { controlData, spinLoding, isDeviceInfo } = this.state;
    const { deptNum } = this.props;
    return Map ? (
      <div className={style.mymap}>
        <div id="myMap" className={style.amap} />
        {controlData && controlData.length ? (
          <Control
            controlData={controlData}
            onInitControl={this.onInitControl.bind(this)}
            handelSelectData={this.handelSelectData}
            deptNum={deptNum}
          />
        ) : (
          ''
        )}

        {isDeviceInfo ? <DeviceInfo data={this.__AMapData__} ref={this.DeviceInfoRef} /> : null}
        {spinLoding ? (
          <div className={style.full_style}>{this._onLoadingRender(false, true)}</div>
        ) : null}
      </div>
    ) : (
      <div className={style.empty}>
        <Empty
          imageStyle={{ height: '150px' }}
          image={ImageRes.drak_error}
          description="地图加载失败"
        />
        <Button
          onClick={() => AMapLoad(this.AMapRefresh.bind(this))}
          ghost={true}
          type="primary"
          shape="round"
          className={style.empty_refresh}
        >
          重新加载
          <i className={style.empty_refresh_icon} />
        </Button>
      </div>
    );
  }
}
