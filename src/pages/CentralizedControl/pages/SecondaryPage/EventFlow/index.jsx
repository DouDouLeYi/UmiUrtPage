import React from 'react';
import styles from './index.less';
import moment from 'moment';
import _ from 'lodash';
import Record from './Record/index';
import SelectList from './SelectList/index';
import Empty from '#/components/Empty/index';
import { Spin } from 'antd';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { ImageRes } from '@/assets/img/control/index';
import { onOptionDataList } from './SelectList/helper';
import { getRequestByFormId } from '#/services/formService';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { clientMqtt, clearMqtt, STATIONTYPE_ENUM } from '@/pages/helper';
import { eventSecondSelectCodeModal, isTRBoolean, STATIC_CODE } from './helper';
import Progress from '@/pages/CentralizedControl/components/Progress';

const SIZE = 20;

export default class EventFlow extends React.Component {
  _progressRef = React.createRef();
  _recordRef = React.createRef();
  _selectRef = React.createRef();
  isReceiveMQTT = false;
  _quad_ = 'EventFlow';
  static defaultProps = {
    displaySelectList: [
      eventSecondSelectCodeModal.assetType,
      eventSecondSelectCodeModal.manageStatus,
      eventSecondSelectCodeModal.type,
      eventSecondSelectCodeModal.asset,
      eventSecondSelectCodeModal.time,
    ],
  };
  constructor(props) {
    super(props);
    this._MQTT_CLIENT_ = [
      {
        key: 'eventAlertMessage',
        value: '/alertMessage',
        side: 'web',
        mqttType: 'common',
        deptNum: props?.activeAsset?.deptNum || currency?.activeAsset?.deptNum || '',
      },
      { key: 'eventSchedule', value: '/event/schedule', side: '' },
    ];
    this.state = {
      consObj: {},
      spinLoding: true,
      errorMsg: '',
      current: 1,
      activedId: 0,
      eventSelectData: { ...(this.props?.eventSelectData || {}) },
      eventListObj: new window.Map(), //事件数据
      eventRenderObj: {}, //事件显示对象
      headerList: [], //头部显示数据列表
      headerDataObj: {}, //头部选择框内容
      isShowHeader: isTRBoolean(this.props.isShowHeader) ? this.props.isShowHeader : true,
      isUnit: false,
    };
  }

  componentWillUnmount() {
    this.mqttUnubscribe();
    mqttCentre.unsubscribeReconnect(`${this._quad_}Reconnect`);
  }

  async componentDidMount() {
    await this.getFetchConsData();
    await this.mqttSubscribe();
    if (this.props.stationType === STATIONTYPE_ENUM.CENTRALIZED) {
      //只有是风电场才监听工作跟踪
      mqttCentre.subscribeReconnect(`${this._quad_}Reconnect`, async () => {
        this.isReceiveMQTT = true;
        const { apiParams = {}, dicUrl = '', displaySelectList } = this.props;
        let { eventSelectData, current } = this.state;
        let params = { ...eventSelectData, ...apiParams, current, size: SIZE };
        let res = await getRequestByFormId(dicUrl, { ...params }, 'POST');
        if (res && res.statusCode === HttpCode.SUCCESS) {
          this.isReceiveMQTT = false;
          const { array, dataObj } = onOptionDataList(
            res?.headers,
            displaySelectList,
            this.state.isUnit,
          );
          let firstObj = res?.data?.length && res?.data[0];
          this.setState(
            {
              consObj: res,
              headerList: [...array],
              headerDataObj: { ...dataObj },
            },
            async () => {
              await this.handleChangeSlide({ ...firstObj }, true);
              await this.setEventListStructure(this.state.consObj.data || [], false, true);
              await this._recordRef?.current?.upDateList(
                this.state.eventListObj || {},
                this.state.eventRenderObj || {},
                false,
              );
              await this._recordRef?.current?.clearLoading();
              await this._selectRef?.current?.upDateList(this.state.headerDataObj);
            },
          );
        }
      });
    }
  }

  mqttSubscribe = () => {
    const { apiParams = {} } = this.props;
    const { deptNum = '' } = apiParams;
    if (!this.state.isUnit) {
      clientMqtt({
        list: this._MQTT_CLIENT_,
        deptNum,
        callBack: this._clientMessage.bind(this),
        prefix: this._quad_,
      });
    }
  };

  mqttUnubscribe = () => {
    clearMqtt({ list: this._MQTT_CLIENT_, prefix: this._quad_ });
    this._MQTT_CLIENT_ = [];
  };

  setPartsInfo = (unit = false) => {
    if (unit) {
      const { dataObj } = onOptionDataList(
        this.state.consObj?.headers || [],
        this.props.displaySelectList || [],
        unit,
      );
      this.setState(
        {
          headerDataObj: { ...dataObj },
          isUnit: unit,
        },
        () => {
          this.mqttUnubscribe();
          this._selectRef?.current?.upDateList(this.state.headerDataObj);
        },
      );
    } else {
      this.setState(
        {
          isUnit: unit,
        },
        () => {
          this.mqttSubscribe();
        },
      );
    }
  };

  _clientMessage = (res, key = '') => {
    if (this.isReceiveMQTT) return;
    if (key === `${this._quad_}eventSchedule`) {
      this.eventInfoMqttCalalback(res || {});
    } else if (key === `${this._quad_}eventAlertMessage`) {
      this.eventListMqttCalalback(res || []);
    }
  };

  /**
   * 异常信息处理跟踪mqtt
   * @param {object} ele mqtt返回信息
   */
  eventInfoMqttCalalback = (ele = {}) => {
    let _eventListObj = new window.Map([...this.state.eventListObj]),
      eventId = ele?.id;
    let _isTrue = _eventListObj.has(eventId);
    if (_isTrue) {
      let _slide = _eventListObj.get(eventId);
      let _newSlide = { ...(_slide || {}), ...ele };
      _eventListObj.set(eventId, _newSlide);
      if (this.state.activedId === eventId) {
        this._progressRef.current &&
          this._progressRef.current.onChangeEvent({ ..._newSlide }, true);
      }
      this.setState(
        {
          eventListObj: _eventListObj,
        },
        () => {
          this._recordRef?.current?.upDateList(
            this.state.eventListObj || {},
            this.state.eventRenderObj || {},
            true,
          );
        },
      );
    }
  };

  /**
   * 异常信息基础信息mqtt
   * @param {array} data mqtt返回信息
   */
  eventListMqttCalalback = (list = []) => {
    let newList = [];
    _.map(list, (_t) => {
      if (_t?.workType === 'limitRun') return;
      if (currency?.assetObj[_t?.assetNum]) {
        newList.push({ ..._t });
      }
    });
    newList?.length && this.eventListMqttFunc(newList);
  };

  eventListMqttFunc = (list = []) => {
    let { eventSelectData, eventListObj, eventRenderObj } = this.state;
    const { pageType = '' } = this.props;
    let _isTabs = pageType === STATIC_CODE.STATIC_TABS;
    let listObj = eventListObj?.size >= 0 ? new window.Map([...eventListObj]) : new window.Map(),
      renderObj = { ...eventRenderObj },
      _activedId = '';
    let isUpdata = _.map(list, (_l) => {
      if (
        (eventSelectData?.thirdClass === _l?.thirdClass ||
          _isTabs ||
          eventSelectData?.thirdClass === STATIC_CODE.STATIC_ALL) &&
        (eventSelectData?.workType === _l?.workType ||
          eventSelectData?.workType === STATIC_CODE.STATIC_ALL) &&
        (eventSelectData?.assetNum === _l?.assetNum || !eventSelectData?.assetNum) &&
        (eventSelectData?.endTime
          ? moment(eventSelectData?.beginTime) <= _l?.createTime &&
            _l?.createTime <= moment(eventSelectData?.endTime)
          : true)
      ) {
        let _isHas = eventListObj.has(_l?.id);
        let _isSlide = eventListObj.get(_l?.id);
        if (!_isHas || (_isHas && _isSlide?.eliminateStatus !== _l?.eliminateStatus)) {
          this.setHeaderCalculateCount(_l);
        }
        let obj = this.setRecombination(_l, listObj, renderObj);
        listObj = obj?.listObj;
        renderObj = obj?.renderObj;
        return true;
      } else {
        return false;
      }
    });

    if (isUpdata.every((_v) => _v === false)) {
      return;
    }
    listObj = new window.Map([...listObj]);
    this.setState(
      {
        eventListObj: listObj,
        eventRenderObj: renderObj,
      },
      () => {
        let eventRenderList = Object.keys(this.state.eventRenderObj);
        if (eventRenderList?.length) {
          let _time =
            eventRenderList?.length && eventRenderList.sort((a, b) => moment(b) - moment(a))[0];
          let _list = [...this.state.eventRenderObj[_time][_time].values()].sort(
            (a, b) => moment(b?.createTime) - moment(a?.createTime),
          );
          _activedId = _list[0]?.id || '';
        }

        this.handleChangeSlide(
          _activedId ? this.state.eventListObj.get(_activedId) || {} : {},
          true,
        );
        this._recordRef?.current?.upDateList(
          this.state.eventListObj || {},
          this.state.eventRenderObj || {},
        );
        this._recordRef?.current?.clearLoading();
      },
    );
  };

  setParts = (obj = {}) => {
    this.setState(
      {
        activeParts: obj,
      },
      () => {
        this.getFetchConsData();
      },
    );
  };

  /**
   * 请求异常列表数据
   * @param {boolean} isMore 继续请求数据 or 重新请求数据
   * @param {number} current 页数
   * @param {number} size 条数
   * @returns {Promise<void>}
   */

  getFetchConsData = async (isMore = false, current = 1, size = SIZE) => {
    const { apiParams = {}, dicUrl = '', id = 0, displaySelectList = [] } = this.props;
    let { eventSelectData, activeParts = {}, headerDataObj = {} } = this.state,
      _headerDataObj = { ...(headerDataObj || {}) };
    this.isReceiveMQTT = true;
    this.setState({
      isUnit: !!activeParts?.partCode,
    });
    if (activeParts?.partCode) {
      Object.keys(_headerDataObj || {})?.forEach((h) => {
        _headerDataObj[h] = 0;
      });
      this._selectRef?.current?.upDateList && this._selectRef?.current?.upDateList(_headerDataObj);
      this.setState({
        consObj: {},
        eventListObj: new window.Map(),
        eventRenderObj: {},
        current: 1,
      });
      return;
    }
    if (!isMore) {
      this.setState({
        consObj: {},
        eventListObj: new window.Map(),
        eventRenderObj: {},
        headerList: [],
        current: 1,
        spinLoding: true,
      });
    }
    let params = {
      ...apiParams,
      current,
      size,
      assetType: eventSelectData?.thirdClass || '',
      eventState: eventSelectData?.eliminateStatus || '',
      eventType: eventSelectData?.workType || '',
      assetNum: this.props?.activeAsset?.assetNum || eventSelectData?.assetNum || '',
    };

    let res = await getRequestByFormId(dicUrl, { ...params }, 'POST');
    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.isReceiveMQTT = false;
      let resL = [...(res?.data || [])];
      let data = isMore ? [].concat(this.state.consObj?.data, resL) : resL;
      if (!isMore) {
        this.setState(
          {
            activedId: id || res?.data[0]?.id,
          },
          () => {
            let checkSlide = _.filter(res?.data || [], (_t) => _t?.id === this.state.activedId);
            this.handleChangeSlide(checkSlide[0] || {}, false);
          },
        );
      }
      const { array, dataObj } = onOptionDataList(
        res?.headers,
        displaySelectList,
        this.state.isUnit,
      );
      this.setState(
        {
          consObj: { ...res, data },
          headerList: [...array],
          headerDataObj: { ...dataObj },
          spinLoding: false,
          errorMes: '',
        },
        () => {
          this.setEventListStructure(this.state.consObj.data || [], isMore);
        },
      );
    } else {
      this.isReceiveMQTT = false;
      this.setState({
        consObj: {},
        eventListObj: new window.Map(),
        eventRenderObj: {},
        headerList: [],
        spinLoding: false,
        errorMsg: res?.message || '请求数据失败',
      });
    }
  };

  /**
   * 异常列表数组整合
   * @param {array} list 初始化接口返回数据
   * @param {boolean} isMore 上拉 or 筛选
   * @param {boolean} isMqtt 初始化 or mqtt
   */
  setEventListStructure = (list = [], isMore = false, isConnect = false) => {
    let { eventListObj, eventRenderObj } = this.state;
    let newEventListObj = new window.Map([...eventListObj]),
      newEventRenderObj = { ...eventRenderObj };
    if (isConnect) {
      newEventListObj.clear();
      newEventRenderObj = {};
    }
    let listObj =
        newEventListObj?.size >= 0 ? new window.Map([...newEventListObj]) : new window.Map(),
      renderObj = { ...newEventRenderObj };
    _.map(list, (_s) => {
      let obj = this.setRecombination(_s, listObj, renderObj);
      listObj = obj?.listObj;
      renderObj = obj?.renderObj;
    });
    this.setState(
      {
        eventListObj: new window.Map([...listObj]),
        eventRenderObj: renderObj,
      },
      () => {
        if (isMore) {
          this._recordRef?.current?.upDateList(
            this.state.eventListObj || {},
            this.state.eventRenderObj || {},
            isMore,
          );
          this._recordRef?.current?.clearLoading();
        }
      },
    );
  };

  // 处理数据
  setRecombination = (_s = {}, listObj, renderObj) => {
    let { eventSelectData } = this.state;
    const checkEliminateStatus = _s?.thirdClass === 'G0001' ? 'eliminateStatus' : 'confirmed';

    let _isAll = eventSelectData?.eliminateStatus === STATIC_CODE.STATIC_ALL;
    let id = _s?.id;
    let _time = moment(_s?.createTime).format('YYYY-MM-DD'),
      _timeSlide = { id, assetNum: _s?.assetNum, createTime: _s?.createTime };
    listObj.set(id, { ...listObj.get(id), ..._s, timeData: _time });
    if (renderObj[_time]) {
      // 已存在改日期
      let _newMapList = renderObj[_time][_time];
      let isExistence = _newMapList.has(id);
      if (
        (!isExistence && _s[checkEliminateStatus] === eventSelectData?.eliminateStatus) ||
        _isAll
      ) {
        // 如果没有 并且状态相同就加
        _newMapList.set(id, _timeSlide);
      } else if (
        (isExistence && _s[checkEliminateStatus] !== eventSelectData?.eliminateStatus) ||
        _isAll
      ) {
        // 如果有 并且状态不相同就减
        _newMapList.delete(id);
        if (!_newMapList.size) {
          delete renderObj[_time];
        }
      }
    } else {
      // 不存在该日期
      let _m = new window.Map();
      if (_s[checkEliminateStatus] === eventSelectData?.eliminateStatus || _isAll) {
        // 如果没有 并且状态相同就加
        renderObj[_time] = {
          time: _time,
          isOpen: true,
          [_time]: _m.set(id, _timeSlide),
        };
      }
    }
    return { renderObj, listObj };
  };

  /**
   * mqtt计算类型数量
   * @param {boolean} isAdd 是否加减
   * @param {object} slide mqtt推送那条数据
   */
  setHeaderCalculateCount = (slide = {}) => {
    let { headerDataObj, eventListObj } = this.state;
    let eventSlide = eventListObj.get(slide?.id);
    if (!slide?.eliminateStatus || !eventSlide?.id) return;

    let _headersCount = { ...headerDataObj };
    _headersCount[slide?.eliminateStatus] = _headersCount[slide?.eliminateStatus] + 1;
    if (slide?.eliminateStatus === STATIC_CODE.STATIC_ELIMINATE) {
      _headersCount.notEliminated = _headersCount?.notEliminated - 1;
    }

    this.setState(
      {
        headerDataObj: _headersCount,
      },
      () => {
        this._selectRef?.current?.upDateList(this.state.headerDataObj);
      },
    );
  };

  /**
   *上拉筛选重新请求数据
   * @param {boolean} isMore 上拉 or 筛选
   */
  changeUpdata = (isMore = false, obj = {}) => {
    let _assetNum = obj?.assetNum ? obj?.assetNum : this.state.eventSelectData?.assetNum;
    let eventSelectData = {
      ...this.state.eventSelectData,
      ...obj,
      assetNum: _assetNum === 'all' ? '' : _assetNum,
    };
    let { consObj, current } = this.state;
    if (!isMore) {
      this.props.sendEventSelectData && this.props.sendEventSelectData(eventSelectData);
      this.setState(
        {
          eventSelectData,
        },
        () => {
          if (this.state.isUnit) return;
          this._progressRef.current && this._progressRef.current.onChangeEvent('');
          this.getFetchConsData(isMore);
        },
      );
    } else {
      if (current >= Math.ceil(consObj?.total / SIZE)) {
        this._recordRef?.current?.clearLoading();
        return;
      }
      this.setState(
        {
          current: ++current,
        },
        () => {
          this.getFetchConsData(isMore, this.state.current);
        },
      );
    }
  };

  /**
   * 选中某条异常信息通知处理跟踪
   * @param {boolean} isMore 上拉 or 筛选
   * @param {object} slide 当前选中异常信息
   */
  handleChangeSlide = (slide = {}, isMore = false) => {
    this.setState(
      {
        activedId: slide?.id || '',
      },
      () => {
        this._progressRef.current &&
          this._progressRef.current.onChangeEvent(this.state.activedId ? { ...slide } : '', isMore);
      },
    );
  };

  // 暂无数据
  renderEnpty = (errorMsg = '') => {
    return (
      <Empty isBorder={false} isLight={true} icon={ImageRes.work_empty} description={errorMsg} />
    );
  };

  render() {
    const { pageType = '', id = 0, displaySelectList = [], style = {} } = this.props;
    let {
      spinLoding,
      errorMsg,
      eventListObj,
      eventSelectData,
      eventRenderObj,
      isShowHeader,
      headerList,
      headerDataObj,
      activedId,
      isUnit,
    } = this.state;
    return (
      <div
        className={`${styles.eventflow} ${
          pageType === STATIC_CODE.STATIC_TABS ? styles.eventflow_noMar : ''
        }`}
        style={style}
      >
        {errorMsg ? (
          this.renderEnpty(errorMsg)
        ) : spinLoding ? (
          <Spin className={styles.spin} style={{ left: pageType === 'tabs' ? '30%' : '50%' }} />
        ) : (
          <div className={`${styles.eventflow_recordWrap}`}>
            {isShowHeader ? (
              <SelectList
                pageType={pageType}
                eventSelectData={eventSelectData}
                onSelectChange={this.changeUpdata}
                headerList={headerList}
                headerDataObj={headerDataObj}
                displaySelectList={displaySelectList}
                ref={this._selectRef}
                isUnit={isUnit}
              />
            ) : null}
            {Object.keys(eventRenderObj)?.length && !isUnit ? (
              <Record
                changeUpdata={this.changeUpdata}
                handleChangeSlide={this.handleChangeSlide}
                eventListObj={eventListObj}
                eventRenderObj={eventRenderObj}
                pageType={pageType}
                ref={this._recordRef}
                activedId={id ? id : activedId}
              />
            ) : (
              this.renderEnpty('暂无数据')
            )}
          </div>
        )}
        {!isUnit && (
          <Progress
            ref={this._progressRef}
            size={pageType === 'tabs' ? 'small' : 'large'}
            isLoading={spinLoding}
          />
        )}
      </div>
    );
  }
}
