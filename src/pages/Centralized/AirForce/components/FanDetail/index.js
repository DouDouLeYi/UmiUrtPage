import React, { Component } from 'react';
import styles from './style.less';
import { ImageRes } from '@/assets/img/control/index';
import Tabs from '@/components/Tabs';
import PropTypes from 'prop-types';
import MessageList from '@/components/List/MessageList';
import BorderList from '@/components/List/BoderList';
import {
  getProperMes,
  getFanRealTime,
  getPartsRealTime,
  getFindParts,
} from '@/services/centralized';
import { HttpCode } from '#/utils/contacts';
import { WIDGET_ENUM } from '@/pages/Centralized/components/Widget/helper';
import { env } from '@/pages/Centralized/helper';
import EventFlow from '@/pages/Centralized/AirForce/components/EventFlow';
import { Spin } from 'antd';
import Empty from '#/components/Empty';
import RealTimeEchart from './components/realTime';
import { UNIT_ENUM, OPESTATUS_OBJ } from './helper';
import { mqttCentre } from '#/utils/mqttCentre';
import { Debounce } from '#/utils/utils';
import _ from 'lodash';

class RealTime extends Component {
  render() {
    const { isUnit, data, isLoading, errorMsg } = this.props;
    if (errorMsg.length > 0) return <Empty isLight={true} icon={ImageRes.system_error} />;
    if (isLoading)
      return (
        <div className={styles.spinBox}>
          <Spin className={styles.spin_wrap} />
        </div>
      );
    return (
      <div className={styles.flexBox}>
        <div className={styles.flexTop}>
          <BorderList
            arr={isUnit ? data : data?.dataList || []}
            showBorder={true}
            listHeight={isUnit ? 10 : 20}
          />
        </div>
        {!isUnit && (
          <RealTimeEchart
            data={data?.loadCure?.list || []}
            rightData={data?.loadCure?.nowNodeList || []}
          />
        )}
      </div>
    );
  }
}

class WorkTail extends Component {
  ref = React.createRef();
  eventSelectData = {};
  state = {
    isId: false,
  };

  UNSAFE_componentWillReceiveProps(props) {
    const { isWork = false, isUnit = false } = props;
    if (isWork) {
      this.ref?.current?.setPartsInfo(isUnit);
      // if(isUnit)return;
      this.ref?.current && this.ref.current.changeUpdata(false, this.eventSelectData);
      this.setState({
        isId: true,
      });
    }
  }
  sendEventSelectData = (data) => {
    this.eventSelectData = data;
    this.setState({
      isId: true,
    });
  };

  render() {
    const { globalProps, isUnit } = this.props;
    return (
      <div className={styles.workBox}>
        {
          <EventFlow
            ref={this.ref}
            {...globalProps}
            sendEventSelectData={this.sendEventSelectData}
            _props={{
              ...globalProps._props,
              id: this.state.isId ? '' : globalProps._props.id,
              dicUrl: isUnit
                ? '/new-control/secondary/asset/parts'
                : '/new-control/secondary/asset',
            }}
          />
        }
      </div>
    );
  }
}

export default class FanDetail extends Component {
  _fanData_ = {};
  _unitData_ = [];
  _prefix_ = 'fan';
  keyTime = `${this._prefix_}main`;
  //设置中间变量
  state = {
    selectCode: '', //选中部件状态
    parsList: [], //部件
    isLoading: true, //加载状态
    dataList: [], //实时数据
    dataSecond: [], //工作跟踪数据
    dataThird: [], //资产信息数据
    errorMes: '', //错误信息
    selectType: '', //当前tabs栏选中模块
    isWork: false,
    partsImg: '', //部件图片
  };

  async componentDidMount() {
    await this.fetchData();
  }

  componentWillUnmount() {
    //监听阶段卸载mqtt
    mqttCentre.unsubscribe(this.keyTime);
  }
  /**
   * @params object mqtt的回调函数
   **/
  mqttCallBack(item, key = '') {
    const { selectCode, isLoading } = this.state;

    let data = item?.data || [],
      _mqttData = {};
    _.map(data, (_d) => {
      if (_d?.assetNum === this.props?._eventSelectData?.assetNum) {
        _mqttData[_d?.code] = _d?.val;
      }
    });
    if (key === `${this._prefix_}main`) {
      if (selectCode.length > 0 || isLoading) return;
      let newDataList = _.map(this._fanData_.dataList || [], (_d) => {
        const _value = _mqttData[_d?.code];
        return _value ? { ..._d, val: _value } : { ..._d };
      });
      // let newLoadData = _.map(this._fanData_.loadCure?.list||[], _d => { // TODO 交易曲线
      //   const _value = _mqttData[_d?.statusTag];
      //   return _value ? { ..._d, val: _value } : { ..._d }
      // });
      let newNodeData = _.map(this._fanData_.loadCure?.nowNodeList || [], (_d) => {
        const _value = _mqttData[_d?.statusTag];
        return _value ? { ..._d, value: _value } : { ..._d };
      });
      this._fanData_.dataList = newDataList;
      // this._fanData_.loadCure.list = newLoadData;
      this._fanData_.loadCure.nowNodeList = newNodeData;
      this.setState({
        dataList: { ...this._fanData_ },
      });
    } else if (Object.values(UNIT_ENUM).includes(key.split(this._prefix_)[1])) {
      if (!selectCode || isLoading) return;
      let newDataList = _.map(this._unitData_ || [], (_d) => {
        const _value = _mqttData[_d?.code];
        return _value ? { ..._d, val: _value } : { ..._d };
      });
      this._unitData_ = newDataList;
      this.setState({
        dataList: [...this._unitData_],
      });
    }
  }
  /**
   *不同页面渲染不同数据
   **/
  getLastData() {
    const { selectType, dataList, dataSecond, dataThird } = this.state;
    if (selectType === WIDGET_ENUM.WIDGET_REAL_TIME) {
      return dataList;
    } else if (selectType === WIDGET_ENUM.WIDGET_WORK_TAIL) {
      return dataSecond;
    } else {
      return dataThird;
    }
  }
  /**
   *首次加载数据
   **/
  fetchData = async () => {
    const { _eventSelectData, _otherParams, type } = this.props;
    let res = [];
    let assetNum = _eventSelectData?.assetNum || '';
    let deptNum = _otherParams?.deptNum || '';
    let requestObj = {
      [WIDGET_ENUM.WIDGET_REAL_TIME]: {
        name: 'dataList',
        func: getFanRealTime({ assetNum, deptNum }),
      },
      [WIDGET_ENUM.WIDGET_WORK_TAIL]: { name: 'dataSecond', func: null },
      [WIDGET_ENUM.WIDGET_PROP_MESG]: {
        name: 'dataThird',
        func: getProperMes({ assetNum, partsCode: 'DraughtFan', deptNum }),
      },
    };
    res = await Promise.all([
      getFindParts({ equipmentType: 'DraughtFan', deptNum, assetNum }),
      requestObj[type]?.func,
    ]);
    let [resultOne = {}, resultTwo = {}] = res;
    if (
      resultOne &&
      resultOne.statusCode === HttpCode.SUCCESS &&
      type === WIDGET_ENUM.WIDGET_WORK_TAIL
        ? 1
        : resultTwo && resultTwo.statusCode === HttpCode.SUCCESS
    ) {
      if (type === WIDGET_ENUM.WIDGET_PROP_MESG) {
        resultTwo = resultTwo.dataAssetNodeMessageList;
      } else if (type === WIDGET_ENUM.WIDGET_REAL_TIME) {
        // 订阅mqtt
        mqttCentre.subscribe(
          this.keyTime,
          `${env}/web/${_otherParams?.deptNum || ''}/FengJi`,
          this.mqttCallBack.bind(this),
        );
      }
      this._fanData_ = { ...resultTwo };
      this.setState({
        parsList: resultOne?.partsList || [],
        isLoading: false,
        errorMes: '',
        [requestObj[type]?.name]: resultTwo,
        selectType: type,
        partsImg: resultOne?.fanImgUrl || '',
      });
    } else {
      this.setState({
        isLoading: false,
        errorMes: res?.message || '请求数据失败',
      });
    }
  };

  /**
   * @params string 切换 tabs栏
   **/
  changeFn = (type) => {
    const { selectType } = this.state;
    if (selectType === type) return;
    this.setState(
      {
        isLoading: true,
        selectType: type,
      },
      () => {
        this.handelTab();
      },
    );
  };

  /**
   * @params string  部件点击  防抖
   **/
  unitClick = Debounce((val) => {
    this.handelTab(val);
  }, 500);

  /**
   * @params string  切换状态 风机二级弹窗适用于所有切换功能
   **/
  handelTab = (select = '') => {
    const { selectType, parsList } = this.state;
    const _selectCode = this.state.selectCode || '';
    const { _eventSelectData = {}, _otherParams = {} } = this.props;
    let isFan = select.length ? (select === _selectCode ? '' : select) : _selectCode;
    this.setState(
      {
        selectCode: isFan,
        isLoading: true,
        isWork: false,
      },
      async () => {
        mqttCentre.unsubscribe(this.keyTime);
        const { selectCode } = this.state;
        let assetNum = _eventSelectData?.assetNum || '';
        if (selectType === WIDGET_ENUM.WIDGET_REAL_TIME) {
          //点击切换实时数据
          let res = [];
          this.keyTime = `${this._prefix_}${selectCode ? selectCode : 'main'}`;
          if (!selectCode.length) {
            mqttCentre.subscribe(
              this.keyTime,
              `${env}/web/${_otherParams.deptNum || ''}/FengJi`,
              this.mqttCallBack.bind(this),
            );
            res = await getFanRealTime({ assetNum, deptNum: _otherParams?.deptNum || '' });
            this._fanData_ = res;
          } else {
            mqttCentre.subscribe(
              this.keyTime,
              `${env}/web/${_otherParams.deptNum || ''}/${selectCode}`,
              this.mqttCallBack.bind(this),
            );
            let _assetNum = parsList.find((val) => val.partsNum === selectCode)?.assetNum || '';
            res = await getPartsRealTime({
              assetNum: _assetNum,
              deptNum: _otherParams?.deptNum || '',
              code: selectCode,
            });
            this._unitData_ = res?.dataAssetNodeMessageList || [];
          }
          if (res && res.statusCode === HttpCode.SUCCESS) {
            this.setState({
              isLoading: false,
              dataList: !selectCode.length ? res : res?.dataAssetNodeMessageList || [],
              errorMes: '',
            });
          } else {
            this.setState({
              isLoading: false,
              errorMes: res?.message || '请求数据失败',
            });
          }
        } else if (selectType === WIDGET_ENUM.WIDGET_WORK_TAIL) {
          //点击切换工作跟踪
          this.setState({
            isWork: true,
          });
        } else {
          let res = [];
          if (!selectCode.length) {
            res = await getProperMes({
              assetNum,
              partsCode: 'DraughtFan',
              deptNum: _otherParams?.deptNum || '',
            });
            this._fanData_ = res;
          } else {
            let _assetNum = parsList.find((val) => val.partsNum === selectCode)?.assetNum || '';
            res = await getProperMes({
              assetNum: _assetNum,
              partsCode: selectCode,
              deptNum: _otherParams?.deptNum || '',
            });
          }
          if (res && res.statusCode === HttpCode.SUCCESS) {
            this.setState({
              isLoading: false,
              dataThird: res?.dataAssetNodeMessageList || [],
              errorMes: '',
            });
          } else {
            this.setState({
              isLoading: false,
              errorMes: res?.message || '请求数据失败',
            });
          }
        }
      },
    );
  };
  /**
   * @params string  渲染部件
   **/
  leftMain = (val) => {
    if (val?.isPre === 'true') {
      return (
        <>
          {' '}
          <div className={styles.circle_one}>
            {' '}
            <div />{' '}
          </div>
          <div className={styles.line_one} />{' '}
          <div className={styles.unit_body} onClick={() => this.unitClick(val.partsNum)}>
            {val.partsName}
          </div>{' '}
        </>
      );
    } else {
      return (
        <>
          <div className={styles.unit_body} onClick={() => this.unitClick(val.partsNum)}>
            {val.partsName}
          </div>{' '}
          <div className={styles.line_one} />
          <div className={styles.circle_one}>
            {' '}
            <div />{' '}
          </div>
        </>
      );
    }
  };
  /**
   * 面包屑导航
   **/
  hideBread = async () => {
    this.handelTab();
    this.setState({
      selectCode: '',
    });
  };
  /**
   * 部件渲染
   **/
  contentLeft = () => {
    const { selectCode, parsList } = this.state;
    let lineArr = parsList.map((val, index) => {
      return (
        <div
          className={`${styles.pos} ${selectCode === val.partsNum ? styles.selected : ''}`}
          key={index}
          style={{ left: val.left, top: val.top, bottom: val.bottom }}
        >
          {this.leftMain(val)}
        </div>
      );
    });
    return lineArr;
  };

  render() {
    const { _props, type, title } = this.props;
    const { selectCode, isLoading, errorMes, partsImg, parsList } = this.state;
    const Partstitle = parsList.find((val) => val.partsNum === selectCode)?.partsName || '';
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className={styles.statusBox}>
          {' '}
          <span style={{ backgroundColor: OPESTATUS_OBJ[_props?.state]?.color || '' }} />{' '}
          {_props?.realState || ''}
        </div>
        <div className={styles.fanAll}>
          <div className={styles.fanLeft}>
            <div className={styles.imgBox}>
              <img src={partsImg} /> {this.contentLeft()}
            </div>
          </div>
          <div className={styles.fanRight}>
            <div className={styles.fanRightTop}>
              {' '}
              {Partstitle.length > 0 ? (
                <>
                  <font onClick={this.hideBread}>{title || ''}/</font>
                  <span className={styles.titleStyle}>{Partstitle}</span>
                </>
              ) : null}
            </div>
            <Tabs
              brr={[
                { name: '实时数据', Comp: RealTime, key: 'realTime' },
                { name: '工作跟踪', Comp: WorkTail, key: 'workTail' },
                { name: '资产信息', Comp: MessageList, key: 'properMsg' },
              ]}
              data={this.getLastData()}
              isUnit={selectCode.length > 0 ? true : false}
              isWidth={false}
              isPadBottom={true}
              isLoading={isLoading}
              errorMsg={errorMes}
              onChange={this.changeFn}
              type={type || ''}
              globalProps={{ ...this.props }}
              isWork={this.state.isWork}
            />
          </div>
        </div>
      </div>
    );
  }
}

RealTime.propTypes = {
  isUnit: PropTypes.bool,
  data: PropTypes.PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  errorMsg: PropTypes.string,
  isLoading: PropTypes.bool,
};
WorkTail.propTypes = {
  data: PropTypes.PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  isLoading: PropTypes.bool,
  dispatch: PropTypes.func,
  errorMsg: PropTypes.string,
  globalProps: PropTypes.object,
  isUnit: PropTypes.bool,
  isWork: PropTypes.bool,
};
FanDetail.propTypes = {
  type: PropTypes.string,
  isUnit: PropTypes.bool,
  dispatch: PropTypes.func,
  _eventSelectData: PropTypes.object,
  _otherParams: PropTypes.object,
  _props: PropTypes.object,
  title: PropTypes.string,
};
