import React from 'react';
import style from './index.less';
import controlMainBasePage from '@/base/controlMainBasePage';
import _ from 'lodash';
import moment from 'moment';
import emitter from '#/utils/events';
import SlideInModal from '@/pages/Centralized/components/SlideIn';
import FaultModal from '@/pages/Centralized/components/FaultModal';
import { connect } from 'dva';
import { voice } from '@/utils/NewVoice';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { statistical } from '@/utils/statistical';
import { WIDGET_ASSEMBLY, WIDGET_ENUM } from '../Widget';
import { isTRArray, isTRObject, isTRString } from '#/utils/attribute';
import { POSITION_TYPE } from '@/pages/Centralized/components/SlideIn';
import { MOLD_BOTTOM_ENUM } from '@/pages/Centralized/FanMatrix/helper';
import { getDeptData, getStationData } from '@/services/centralized';
import { SECONDARY_HEAD_STATE } from '@/pages/Centralized/AirForce/components/EventFlow/Record/helper';
import {
  CONTROL_EVENT_ENUM,
  EQUIPMENT_ENUM,
  handelArrToObj,
  MQTT_TYPE_ENUM,
  OPERATE_ENUM,
  env,
} from '@/pages/Centralized/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';

const onCheckDataEmpty = (obj = {}) => {
  return !Object.values(obj).filter((n) => {
    if (isTRArray(n)) return n.length;
    if (isTRObject(n)) return Object.keys(n).length;
    return false;
  }).length;
};

const OPERATE_TYPE = {
  [OPERATE_ENUM.OPERATE_STATION]: [
    { type: WIDGET_ENUM.WIDGET_OPER_MESG, refSource: 'stationShiShi' },
    { type: WIDGET_ENUM.WIDGET_LOAD_FORE, refSource: 'stationForecast' },
    { type: WIDGET_ENUM.WIDGET_STAT_MESG, refSource: 'stationInformation' },
  ],
  [OPERATE_ENUM.OPERATE_DIAGRAM]: [
    { type: WIDGET_ENUM.WIDGET_OPER_MESG, refSource: 'diagramShiShi' },
    { type: WIDGET_ENUM.WIDGET_LOAD_FORE, refSource: 'diagramForecast' },
    { type: WIDGET_ENUM.WIDGET_STAT_MESG, refSource: 'diagramInformation' },
  ],
  [OPERATE_ENUM.OPERATE_FAN_MATRIX]: [
    { type: WIDGET_ENUM.WIDGET_OPER_MESG, refSource: 'deptfanShiShi' },
    { type: WIDGET_ENUM.WIDGET_LOAD_FORE, refSource: 'deptfanForecast' },
    { type: WIDGET_ENUM.WIDGET_STAT_MESG, refSource: 'deptfanInformation' },
  ],
};

const DEVICE_TYPE = {
  [EQUIPMENT_ENUM.EQUIPMENT_FAN]: [
    { type: WIDGET_ENUM.WIDGET_REAL_TIME, refSource: 'stationReal' },
    { type: WIDGET_ENUM.WIDGET_WORK_TAIL, refSource: 'stationTrack' },
    { type: WIDGET_ENUM.WIDGET_PROP_MESG, refSource: 'stationAssets' },
  ],
  [EQUIPMENT_ENUM.EQUIPMENT_BOOST]: [
    { type: WIDGET_ENUM.WIDGET_REAL_TIME, refSource: 'boostReal' },
    { type: WIDGET_ENUM.WIDGET_WORK_TAIL, refSource: 'boostTrack' },
    { type: WIDGET_ENUM.WIDGET_PROP_MESG, refSource: 'boostnAssets' },
  ],
};

const MQTT_ENUM = {
  MQTT_ENUM_GOPERATIONINDEXEN: 'GOperationIndexEn',
  MQTT_ENUM_EVENTSTATUS: 'EventStatus',
  MQTT_ENUM_MAINEVENT: 'SliderEvent',
  MQTT_ENUM_MAINEVENTSCHEDULE: 'mainEventSchedule',
  MQTT_ENUM_MAIN: 'main',
  MQTT_ENUM_OPERATIONINDEX: 'operationIndex',
  MQTT_ENUM_LOADFORECASE: 'loadForecast',
};

class CebSider extends controlMainBasePage {
  _ISOVERFOW_ = true;
  _temporaryData_ = {};
  _temporaryDeviceData = {};
  _curruntAssetNum_ = '';
  _quad_ = 'sider';
  AMapCenter = {};
  AMapBounds = {};
  isReceiveMQTT = false;
  refresh = null;
  _MQTT_LIST_ = [
    { key: MQTT_ENUM.MQTT_ENUM_GOPERATIONINDEXEN, value: '/status', side: 'web' },
    { key: MQTT_ENUM.MQTT_ENUM_MAINEVENTSCHEDULE, value: '/event/schedule', side: '' },
    { key: MQTT_ENUM.MQTT_ENUM_MAINEVENT, value: '/event', side: '' },
    { key: MQTT_ENUM.MQTT_ENUM_MAIN, value: '/indexFanMessage', side: 'web' },
    { key: MQTT_ENUM.MQTT_ENUM_OPERATIONINDEX, value: '/operationIndex', side: 'web' },
    { key: MQTT_ENUM.MQTT_ENUM_LOADFORECASE, value: '/loadForecast', side: 'web' },
  ];

  constructor(props) {
    super(props);
    this.state.deviceStatus = '';
    this.state.allData = {};
    this.state.operateStatus = props.pageOperate || '';
    this.state.spinLoading = true;
    this.state.deviceData = {};
    this.state.mapObj = {};
    this.state.AMapData = [];
    this.state.itemData = {};
    this.state.faultModal = true;
    this.state.faultList = {};
    this.state.voiceArr = [];
  }

  async componentDidMount() {
    if (!this.props.isNoInit) {
      await this._onInit();
    }
  }

  clearRefresh = () => {
    this.refresh && clearTimeout(this.refresh);
    this.refresh = null;
  };

  refreshFn = (deptObj) => {
    if (this.refresh) {
      return;
    }
    let end = moment().add(1, 'days').startOf('day').add(2, 'minutes');
    let start = moment();
    let diff = moment(end).diff(moment(start), 'seconds');
    this.refresh = setTimeout(async () => {
      await this.clearRefresh();
      await this._onInitData(deptObj);
      this.refreshFn(deptObj);
    }, diff * 1000);
  };

  _onInit = async (deptObj = {}) => {
    this._canvasClear(JSON.stringify(deptObj) !== '{}');
    await this._onInitData(deptObj);
    await this.refreshFn(deptObj);
    await this.monitorMqtt();
    mqttCentre.subscribeReconnect(`${this._quad_}Reconnect`, async () => {
      const { globalProps = {}, deptId, qid } = this.props;
      if (!this.state.deviceStatus) {
        this.isReceiveMQTT = true;
        let stationParams = { deptNum: globalProps.deptNum || '', deptId: deptId || qid || '' };
        let response = await getStationData(stationParams);
        if (response && response.statusCode === HttpCode.SUCCESS) {
          this.isReceiveMQTT = false;
          let dateobj = _.omit(response, ['message', 'result', 'statusCode']);
          // 运行指标单独处理
          let _key = 'deptOperationIndex';
          let obj = {};
          this._temporaryData_[_key]?.forEach((n) => {
            obj[n.code] = n;
          });
          dateobj[_key]?.forEach((n) => {
            if (n.val !== '' && n.val !== null) {
              obj[n.code] = n;
            }
          });
          dateobj[_key] = Object.keys(obj).map((n) => {
            return obj[n];
          });

          this._temporaryData_ = { ...dateobj };
          this.setState({
            allData: { ...dateobj },
          });
        }
      } else {
        this.isReceiveMQTT = true;
        let params = {
          deptNum: globalProps.deptNum || '',
          viewId: globalProps.id || '',
          code: 'OperationIndexCode',
          assetNum: this._curruntAssetNum_,
        };

        let response = await getDeptData(params);
        if (response && response.statusCode === HttpCode.SUCCESS) {
          this.isReceiveMQTT = false;
          let dateobj = _.omit(response, ['message', 'result', 'statusCode']);
          this._temporaryDeviceData = { ...dateobj };
          this.setState({
            deviceData: { ...dateobj },
          });
        }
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
    mqttCentre.subscribe(
      `${this._quad_}${MQTT_TYPE_ENUM.LOADLINE}`,
      `${env || ''}${this.props.deptNum}`,
      this._clientLoadForecastEnMessage.bind(this),
    );
  };

  _clientLoadForecastEnMessage = (res = {}, key = '') => {
    if (res?.messageType === 'LoadForecastEn') {
      this.getMqttData(res, key);
    }
  };

  voiceStr = (n) => {
    const isNot = n.eventState === SECONDARY_HEAD_STATE.notEliminated,
      isText = n?.disPlay !== '1';
    return `${moment(isNot ? n?.createAt || '' : n?.updateAt || '').format(
      'YYYY-MM-DD HH:mm:ss',
    )} ${n?.name || ''}：${n?.content || ''}${isText ? '状态：' : ''}${
      isText ? (isNot ? '动作' : '复归') : ''
    }`;
  };

  _clientMessage = async (res, key = '') => {
    if (this.isReceiveMQTT) return;
    try {
      if (
        [
          `${this._quad_}${MQTT_ENUM.MQTT_ENUM_MAIN}`,
          `${this._quad_}${MQTT_ENUM.MQTT_ENUM_GOPERATIONINDEXEN}`,
          `${this._quad_}${MQTT_ENUM.MQTT_ENUM_OPERATIONINDEX}`,
          `${this._quad_}${MQTT_ENUM.MQTT_ENUM_LOADFORECASE}`,
          `${this._quad_}${MQTT_TYPE_ENUM.LOADLINE}`,
        ].indexOf(key) >= 0
      ) {
        this.getMqttData(res, key);
      } else if (
        [`${this._quad_}${MQTT_ENUM.MQTT_ENUM_MAINEVENTSCHEDULE}`].indexOf(key) >= 0 ||
        [`${this._quad_}${MQTT_ENUM.MQTT_ENUM_MAINEVENT}`].indexOf(key) >= 0
      ) {
        const { airForceData } = this.props;

        // 故障弹框
        if (
          key === `${this._quad_}${MQTT_ENUM.MQTT_ENUM_MAINEVENT}` &&
          res?.data instanceof Array
        ) {
          // eliminate
          let obj = { ...this.state.faultList };
          let voiceArr = [];
          res?.data.forEach((n) => {
            if (n.show === '1' && airForceData[n.assetNum]) {
              obj[n.id] = {
                ...n,
                name: (airForceData[n.assetNum] && airForceData[n.assetNum].deviceData?.name) || '',
              };
              voiceArr.push({ text: this.voiceStr(obj[n.id]), id: n.id });
            }
          });
          this.setState({
            faultList: obj,
          });
          let faultData = Object.keys(obj).map((key1) => {
            return obj[key1];
          });
          if (String(this.props.userMobile) !== '13269424998') {
            // 故障弹框 参数 -> params 组件
            voice.setCallBack(this.voiceCallBack);
            voice.add(voiceArr, { faultData: faultData.reverse() });
          }
        }
        this.getMqttData(res, key, 'event');
        if (key === `${this._quad_}${MQTT_ENUM.MQTT_ENUM_MAINEVENTSCHEDULE}`) {
          this.mqttCallBackSecond(res);
        }
      }
    } catch (e) {
      // console.log(e)
    }
  };

  voiceCallBack = async (cur = {}) => {
    let { voiceArr, faultList } = this.state;
    if (cur?.id && faultList[cur.id] && voiceArr.indexOf(cur.id) === -1) {
      voiceArr.push(cur.id);
    }
    this.setState({
      voiceArr,
    });

    let faultData = voiceArr.map((n) => {
      return faultList[n];
    });
    const { globalProps } = this.props;

    await SlideInModal.show(
      {
        deptNum: globalProps.deptNum,
        changeFaultModal: this.changeFaultModal,
        data: faultData.reverse(),
        positionType: POSITION_TYPE.BOTTOM,
        duration: 1000,
      },
      FaultModal,
    );
  };

  changeFaultModal = () => {
    SlideInModal.dismiss();
    let { faultList, voiceArr } = this.state;
    Object.keys(faultList).forEach((id) => {
      if (voiceArr.indexOf(id) !== -1) {
        delete faultList[id];
      }
    });
    this.setState({ faultModal: !this.state.faultModal, faultList, voiceArr: [] });
  };

  componentWillUnmount() {
    this._canvasClear();
    this.clearRefresh();
    voice.destory();
    clearMqtt({ list: this._MQTT_LIST_, prefix: this._quad_ });
    mqttCentre.unsubscribeReconnect(`${this._quad_}Reconnect`);
    this.setState = () => false;
    SlideInModal.dismiss(true);
    mqttCentre.subscribe(`${this._quad_}LoadForecastEn`);
  }

  mqttCallBackSecond(res) {
    const { spinLoading } = this.state;
    if (spinLoading) return;
    let curType = WIDGET_ENUM.WIDGET_WORK_TAIL;
    if (!this._temporaryDeviceData[curType]) return;
    let resultData = [...this._temporaryDeviceData[curType]];
    this._temporaryDeviceData[curType] = resultData.map((item) => {
      let data = item.data;
      data.forEach((val, index) => {
        if (val.id === res.eventInfoId) {
          data[index].schedule = res.schedule;
          data[index].scheduleDesc = res.scheduleDesc;
        }
      });
      return { ...item, data: [...data] };
    });
    this.setState({
      deviceData: this._temporaryDeviceData,
    });
  }

  async _onInitData(deptObj = {}) {
    const { globalProps = {}, deptId, qid, isGetData } = this.props;
    if (isGetData && isGetData !== '风电') return;
    let obj =
      JSON.stringify(deptObj) === '{}'
        ? { deptNum: globalProps.deptNum || '', deptId: deptId || qid || '' }
        : { ...deptObj };
    if (!obj.deptNum) {
      return;
    }
    this.isReceiveMQTT = true;
    this._isLoading_ = true;
    let response = await getStationData(obj);
    if (response && response.statusCode === HttpCode.SUCCESS) {
      this._isLoading_ = false;
      this.isReceiveMQTT = false;

      let dateobj = _.omit(response, ['message', 'result', 'statusCode']);
      this._temporaryData_ = { ...dateobj };
      this._curruntAssetNum_ = '';
      this.props.dispatch({
        type: 'airforce/onChangeData',
        payload: {
          Message: { ...dateobj },
        },
      });
      this.setState({
        allData: { ...dateobj },
        spinLoading: false,
        deviceStatus: '',
        errorMsg: '',
      });
    } else {
      this.isLoading = false;
      this.isReceiveMQTT = false;
      this._temporaryData_ = {};
      this.setState({
        allData: {},
        spinLoading: false,
        deviceStatus: '',
        errorMsg: response?.message || '请求数据失败',
      });
    }
  }

  /**
   * 接收mqtt数据
   * @param res 数据
   * @param key key值
   * @param type 推送的是实时数据还是其他的
   */
  getMqttData(res = {}, key = '', type = '') {
    const { deviceStatus, spinLoading, itemData } = this.state,
      deptOperationIndex = `${this._quad_}${MQTT_ENUM.MQTT_ENUM_OPERATIONINDEX}`,
      mainEvent = `${this._quad_}${MQTT_ENUM.MQTT_ENUM_MAINEVENT}`,
      indexFanMessage = `${this._quad_}${MQTT_ENUM.MQTT_ENUM_GOPERATIONINDEXEN}`,
      main = `${this._quad_}${MQTT_ENUM.MQTT_ENUM_MAIN}`,
      loadForcase = `${this._quad_}${MQTT_ENUM.MQTT_ENUM_LOADFORECASE}`,
      LoadForcaseEn = `${this._quad_}${MQTT_TYPE_ENUM.LOADLINE}`;

    const transformationList = {
      [deptOperationIndex]: 'deptOperationIndex',
      [loadForcase]: 'loadCure',
      [LoadForcaseEn]: 'loadCure',
    };

    try {
      let transformationKey = transformationList[key] || '';
      // type === true 事件推送
      if (type) {
        if (spinLoading) return;
        let curType = WIDGET_ENUM.WIDGET_WORK_TAIL;
        if (!this._temporaryDeviceData[curType]) return;
        let obj = handelArrToObj(key === mainEvent ? res?.data : [{ ...res }], 'eventType', true),
          _itemData = { ...itemData };
        if (
          (obj.limitRun &&
            this._temporaryDeviceData.realTime &&
            _itemData?.fanId === obj?.limitRun[0]?.assetNum) ||
          ''
        ) {
          //单独处理的 限电运行
          _itemData = {
            ..._itemData,
            xdyx: obj.limitRun.filter(
              (m) => m?.assetNum === _itemData?.fanId && m.eventState !== 'eliminate',
            ).length,
          };
          this.setState({
            itemData: _itemData,
          });
        }
        let resultData = [...this._temporaryDeviceData[curType]];
        this._temporaryDeviceData[curType] = resultData.map((item) => {
          if (obj[item.code] && item.code) {
            let data = obj[item.code];
            let allData = item.data;
            data.forEach((val) => {
              if (val.assetNum === item.assetNum) {
                if (!allData.length) {
                  allData.push(val);
                } else {
                  let _index = allData.findIndex((bal) => bal.id === val.id);
                  if (_index === -1) {
                    allData.unshift(val);
                  } else {
                    allData[_index] = { ...allData[_index], ...val };
                  }
                }
              }
            });
            return { ...item, data: [...allData] };
          }
          return item;
        });
        this.setState({
          deviceData: this._temporaryDeviceData,
        });
      } else {
        if (!this.isLoading && transformationKey) {
          let resultData = { ...this._temporaryData_ },
            isFlag = false; // 标识是否需要更新state
          // 功率曲线
          if (key === loadForcase) {
            // 右侧图例数据
            let nowNodeList = resultData[transformationKey].nowNodeList,
              _mqttData = {};
            _.map(res?.data || [], (_mt) => {
              _mqttData[_mt?.code] = _mt?.val || '-';
            });
            nowNodeList = nowNodeList.map((val) => {
              const _value = _mqttData[val?.statusTag];
              return _value ? { ...val, value: _value } : { ...val };
            });
            resultData[transformationKey].nowNodeList = nowNodeList;
            this._temporaryData_ = { ...resultData };
            isFlag = true;
          }
          // 运行指标单独处理
          else if (key === deptOperationIndex) {
            let obj = {};
            resultData[transformationKey].forEach((n) => {
              obj[n.code] = n;
            });
            res.data.forEach((n) => {
              if (obj[n.code] && n.val) {
                obj[n.code] = { ...obj[n.code], ...n };
              }
            });
            resultData[transformationKey] = Object.keys(obj).map((n) => {
              return obj[n];
            });

            this._temporaryData_ = { ...resultData };
            isFlag = true;
          } else if (key === LoadForcaseEn) {
            // 左侧折线图数据
            if (res.data?.list?.length) {
              let list = resultData[transformationKey].list;
              let resultList = res.data?.list;
              list = list.map((val) => {
                let _result = resultList.find((bal) => bal.name === val.name)?.list;
                let _list = val.list;
                if (val.statusTag === 'forecastPower') {
                  let powerData = resultList.find((a) => a.statusTag === 'WF7')?.list[0] || {};
                  _list = _list.filter((cal) => !(cal?.title === powerData?.title || ''));
                } else {
                  _(_result).forEach((cal) => {
                    let _index = _list.findIndex((bal) => cal.title === bal.title);
                    if (_index === -1) {
                      _list.push(cal);
                    } else {
                      _list[_index] = cal;
                    }
                  });
                }
                return { ...val, list: [..._list] };
              });
              resultData[transformationKey].list = list;
              this._temporaryData_ = { ...resultData };
              isFlag = true;
            }
          }
          if (deviceStatus.length > 0 || !isFlag) return;
          this.props.dispatch({
            type: 'airforce/onChangeData',
            payload: {
              Message: { ...resultData },
            },
          });
          this.setState({
            allData: resultData,
          });
        } else if (!this.isLoading && !spinLoading && this._curruntAssetNum_.length > 0) {
          // 实时数据
          if (key === indexFanMessage || key === main) {
            let array = res.data.filter((n) => n.assetNum === this._curruntAssetNum_);
            let curType = WIDGET_ENUM.WIDGET_REAL_TIME;
            if (array.length > 0) {
              let obj = handelArrToObj(array, 'code');
              this._temporaryDeviceData[curType] = this._temporaryDeviceData[curType].map(
                (item) => {
                  let _item = { ...item };
                  if (
                    obj[item.code] &&
                    item.code === obj[item.code].code &&
                    item.val !== undefined
                  ) {
                    _item = {
                      ...item,
                      val: obj[item.code].val,
                      realState: item.code === 'state' ? obj?.realState?.val || 0 : item?.realState,
                      limitRun: item.code === 'state' ? obj?.limitRun?.val : item?.limitRun,
                    };
                  }
                  if (
                    item.code === MOLD_BOTTOM_ENUM.MOLD_BOTTOM_GONG &&
                    obj?.powerPercentage &&
                    isTRString(item[obj?.powerPercentage?.code])
                  ) {
                    _item = {
                      ...item,
                      powerPercentage: obj?.powerPercentage?.val,
                    };
                  }
                  return _item;
                },
              );
            }
            this.setState({
              deviceData: this._temporaryDeviceData,
            });
          }
        }
      }
    } catch (e) {
      //
    }
  }

  getDataList() {
    const { deviceStatus, operateStatus } = this.state;
    if (deviceStatus.length > 0) return DEVICE_TYPE[deviceStatus] || [];
    return OPERATE_TYPE[operateStatus] || [];
  }

  async updateStatus(e) {
    this._canvasClear(e?.fanId || '');
    const { operateKey = '', deviceKey = '', fanId = '' } = e || {},
      { pageOperate = {} } = this.props;
    const updateObj = {
      operateStatus: operateKey ? operateKey : pageOperate,
      deviceStatus: deviceKey,
      errorMsg: '',
      deviceData: {},
      itemData: { ...e },
      allData: { ...this._temporaryData_ },
    };
    if (deviceKey.length === 0) {
      this.setState({
        ...updateObj,
      });
    }
    this._curruntAssetNum_ = fanId;
    this._temporaryDeviceData = {};
    if (deviceKey.length !== 0) {
      this.setState(
        {
          spinLoading: true,
        },
        () => {
          this.getRealTime(fanId, e, updateObj);
        },
      );
    }
  }

  async getRealTime(fanId = '', e = {}, other = {}) {
    this.isReceiveMQTT = true;
    const { globalProps = {} } = this.props;
    let obj = {
      deptNum: globalProps.deptNum || '',
      viewId: globalProps.id || '',
      code: 'OperationIndexCode',
      assetNum: fanId,
    };

    let response = await getDeptData(obj);
    if (response?.statusCode === HttpCode.SUCCESS) {
      this.isReceiveMQTT = false;
      let dateobj = _.omit(response, ['message', 'result', 'statusCode']);
      this._temporaryDeviceData = { ...dateobj };
      let realTime = (dateobj.realTime || []).map((m) => {
        if (m?.code === 'state') {
          return { ...m, xdyx: e.xdyx === undefined ? false : e.xdyx };
        }
        return m;
      });
      this.setState({
        ...other,
        deviceData: { ...dateobj, realTime: realTime },
        spinLoading: false,
        errorMsg: '',
      });
    } else {
      this.isReceiveMQTT = false;
      this.setState({
        ...other,
        spinLoading: false,
        errorMsg: response?.message || '请求数据失败',
      });
    }
  }

  _changeOverView = (e) => {
    this.setState({
      mapObj: e || {},
    });
    this.refs?.stationInformation?.handerOverViewFn(!e?.isOverView || false);
    this.refs?.stationAssets?.handerOverViewFn(!e?.isOverView || false);
    this.refs?.boostnAssets?.handerOverViewFn(!e?.isOverView || false);
  };

  _setAMapData = (list) => {
    this.setState({
      AMapData: list || [],
    });
  };

  _getAMapInfo = async (e) => {
    this.AMapCenter = e ? e?.aMapCenter : this.AMapCenter;
    this.AMapBounds = e ? e?.aMapBounds : this.AMapBounds;
    await this.refs?.stationInformation?.setAMapBounds({
      AMapCenter: this.AMapCenter || {},
      AMapBounds: this.AMapBounds || {},
    });
    await this.refs?.stationAssets?.setAMapBounds({
      AMapCenter: this.AMapCenter || {},
      AMapBounds: this.AMapBounds || {},
    });
    await this.refs?.boostnAssets?.setAMapBounds({
      AMapCenter: this.AMapCenter || {},
      AMapBounds: this.AMapBounds || {},
    });

    try {
      if (AMap?.Map && Object.keys(this.props.AMapData?.allData || {})?.length) {
        emitter.emit('OverViewRefreshAMap', AMap?.Map);
      }
    } catch (err) {
      // console.log(e)
    }
  };

  _onClickDiagram = () => {
    const { handelTabView, diagramObj } = this.props;
    handelTabView(diagramObj);
    statistical('风机', '点击', '实时数据切换一次接线图');
  };

  _canvasClear = (bool = true) => {
    const canvasRef = this.refs[
      OPERATE_TYPE[this.state.operateStatus] && OPERATE_TYPE[this.state.operateStatus][1]?.refSource
    ];
    if (canvasRef && bool) {
      canvasRef?._echartsInit();
    }
  };

  _onLoadContentRender() {
    const {
      allData = {},
      errorMsg,
      spinLoading,
      deviceStatus,
      deviceData = {},
      mapObj,
      AMapData,
      itemData,
    } = this.state;
    const { globalProps, refSource } = this.props;
    const secondObject = {
      _props: {
        pageType: 'tabs',
        id: '',
        dicUrl: '/new-control/secondary/asset',
        realState: this._temporaryDeviceData?.realTime
          ? this._temporaryDeviceData?.realTime[0]?.realState || ''
          : '',
        state: this._temporaryDeviceData?.realTime
          ? this._temporaryDeviceData?.realTime[0]?.val || ''
          : '',
      },
      displaySelectList: ['EventType', 'SecondaryHeadState', 'time'],
      _otherParams: {
        deptNum: this.props.centralized?.deptNum || this.props.globalProps?.deptNum || '',
      },
      _eventSelectData: {
        eventState: this.props.centralized?.eventSeletData?.secondaryHeadState || 'notEliminated',
        eventType:
          CONTROL_EVENT_ENUM[this.props.centralized?.eventSeletData?.parentTagName] || 'fault',
        assetNum: this._curruntAssetNum_ || this.props.globalProps?.assetNum || '',
      },
    };
    if (spinLoading) return this._onLoadingRender(false, true);
    if (errorMsg.length > 0) return this._onErrorRender(errorMsg, false, true);
    const datalist = this.getDataList(),
      isDevice = deviceStatus.length > 0;
    if (onCheckDataEmpty(isDevice ? deviceData : allData)) return this._onEmptyRender(false, true);
    let obj = {},
      fanSlide = {};
    return datalist.map((n, index) => {
      const ItemComponent = WIDGET_ASSEMBLY[n.type];
      obj.data = allData[n.type];
      if (isDevice) {
        obj.data = deviceData[n.type];
        fanSlide = { ...itemData, limitRun: deviceData.realTime[0]?.limitRun || 0 };
      }
      return (
        <ItemComponent
          title={
            (this._temporaryDeviceData?.realTime && this._temporaryDeviceData?.realTime[0]?.name) ||
            ''
          }
          handelTabView={this._onClickDiagram}
          deviceStatus={deviceStatus}
          ref={n.refSource}
          key={n.refSource}
          {...obj}
          {...n}
          refSource={refSource}
          isOverflowHidden={this._ISOVERFOW_}
          isLast={index === datalist.length - 1}
          mapObj={mapObj}
          deptViewType={globalProps?.deptViewType}
          AMapData={AMapData}
          {...secondObject}
          fanSlide={fanSlide}
          isGetData={this.props?.isGetData}
          setAMapInfo={this._getAMapInfo}
        />
      );
    });
  }

  render() {
    return (
      <div
        className={`${style.container} ${
          this._ISOVERFOW_ ? style.overflow_hidden : style.overflow
        }`}
      >
        {this._onLoadContentRender()}
      </div>
    );
  }
}

export default connect(
  ({ airforce, centralized, user }) => {
    return {
      airforce,
      centralized,
      userMobile: user?.currentUser?.mobile || '',
      AMapData: airforce?.AMapData,
      deptId: centralized?.deptId,
      deptNum: centralized?.deptNum,
    };
  },
  null,
  null,
  { forwardRef: true },
)(CebSider);
