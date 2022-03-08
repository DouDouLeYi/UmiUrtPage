import React, { useState, useEffect, useRef, Component } from 'react';
import Tabs from '@/components/Tabs';
import BoderList from '@/components/List/BoderList';
import MessageList from '@/components/List/MessageList';
import { getStationSecond } from '@/services/centralized';
import { HttpCode } from '#/utils/contacts';
import PropTypes from 'prop-types';
import { WIDGET_ENUM } from '@/pages/Centralized/components/Widget/helper';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import { connect } from 'dva';
import { getOption } from '@/pages/Centralized/components/Widget/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import styles from './index.less';
import _ from 'lodash';
import * as echarts from 'echarts';
let myChart = null;

//运行指标
function OperatingIndex({ data, isLoading }) {
  return <BoderList arr={data} size={17} isLoading={isLoading} />;
}

class LoadData extends Component {
  __orginData__ = [];
  state = {
    selectResult: [],
  };

  componentDidMount() {
    myChart = echarts.init(this.ref);
    this.setEcharts();
    window.addEventListener('resize', this._onResize, false);
  }
  componentWillUnmount() {
    myChart && myChart.dispose();
    window.removeEventListener('resize', this._onResize, false);
  }

  UNSAFE_componentWillReceiveProps() {
    this.setEcharts(undefined, true);
  }

  _onResize = () => {
    myChart && myChart.resize();
  };
  legendClick = (val) => {
    let arr = [...this.state.selectResult];
    if (arr.includes(val.name)) {
      arr = arr.filter((bal) => bal != val.name);
    } else {
      arr.push(val.name);
    }
    this.setState({
      selectResult: arr,
    });
    this.setEcharts(arr);
  };
  setEcharts = (arr, isReceive) => {
    const { data } = this.props;
    const result = data?.list || [];
    if (isReceive) {
      const filterList = result.map((n) => {
        const arr1 = n.list;
        return arr1[arr1.length - 1];
      });
      if (JSON.stringify(filterList) === JSON.stringify(this.__orginData__)) {
        return;
      }
      this.__orginData__ = [...filterList];
    }
    const { selectResult } = this.state;
    const rightData = data?.nowNodeList || [];
    let resultData = result.filter((val) => !(arr ? arr : selectResult).includes(val.name));
    let option = myChart ? getOption([...resultData], true, rightData, 20, 10, 30) : {};
    myChart && myChart.setOption(option, true);
  };
  render() {
    const { data } = this.props;
    const { selectResult } = this.state;
    const rightData = data?.nowNodeList || [];
    return (
      <div className={styles.container}>
        <div className={styles.containerNext} style={{ background: 'transparent' }}>
          <div className={styles.header}>
            {rightData.map((val, index) => {
              return (
                <div
                  key={`${index}`}
                  className={selectResult.includes(val.name) ? styles.greyColor : null}
                  onClick={() => this.legendClick(val)}
                >
                  <div className={styles.headerTop}>
                    <span style={{ backgroundColor: val?.color || '' }} /> {val?.name || ''}
                    <font>({val?.unit || ''})</font>
                  </div>
                  <div className={styles.headerBottom}>{val?.value || ''}</div>
                </div>
              );
            })}
          </div>
          <div ref={(v) => (this.ref = v)} style={{ flex: 1, height: '250px' }} />
        </div>
      </div>
    );
  }
}
LoadData.propTypes = {
  data: PropTypes.object,
};

//功率曲线
function PowerCurve({ data, errorMsg }) {
  return (
    <div className={styles.PowerCurve_wrap}>
      {data?.list ? (
        <LoadData data={data} />
      ) : (
        <Empty
          isBorder={false}
          isLight={true}
          icon={ImageRes[errorMsg.length > 0 ? 'system_error' : 'work_empty']}
          description={errorMsg.length > 0 ? errorMsg : '暂无数据'}
        />
      )}
    </div>
  );
}

//场站信息
function StationMessage({ data, isLoading, errorMsg }) {
  return (
    <MessageList
      data={data}
      titleSize={18}
      isLoading={isLoading}
      errorMsg={errorMsg}
      leftWidth={70}
      rightWidth={30}
    />
  );
}

const DATA_LIST = [
  {
    name: '运行指标',
    key: WIDGET_ENUM.WIDGET_OPER_MESG,
    Comp: OperatingIndex,
  },
  {
    name: '功率曲线',
    key: WIDGET_ENUM.WIDGET_LOAD_FORE,
    Comp: PowerCurve,
  },
  {
    name: '场站信息',
    key: WIDGET_ENUM.WIDGET_STAT_MESG,
    Comp: StationMessage,
  },
];

const MQTT_KEY = 'OperationIndex';
const prefix = 'stationSecond',
  MQTT_LIST = [{ value: '/operationIndex', side: 'web', key: MQTT_KEY }];
function SecondDetails({ type, deptNum, Message, deptId }) {
  const [operationList, setOperation] = useState([]); //运行指标
  const [powerCurve, setPowerCurve] = useState({}); //功率曲线
  const [stationList, setStation] = useState([]); //场站信息
  const [tabsType, setTab] = useState(type); //tabs切换区分
  const [isLoading, setLoding] = useState(true);
  const [errorMsg, setError] = useState('');

  //请求场站信息数据
  const getRequest = async (_type) => {
    setLoding(true);
    let obj = {
      deptId,
      deptNum,
    };
    const response = await getStationSecond(_type, obj);
    if (response && response.statusCode === HttpCode.SUCCESS) {
      if (_type === WIDGET_ENUM.WIDGET_OPER_MESG) {
        //判断等于运行指标
        setOperation(response?.[WIDGET_ENUM.WIDGET_OPER_MESG]);
      } else {
        setStation(response?.[WIDGET_ENUM.WIDGET_STAT_MESG]);
      }
    } else {
      setError(response?.message);
    }
    setLoding(false);
  };

  useEffect(() => {
    if (type === WIDGET_ENUM.WIDGET_OPER_MESG) {
      //运行指标
      getRequest(type);
    } else if (type === WIDGET_ENUM.WIDGET_STAT_MESG) {
      //功率曲线
      getRequest(type);
    }
    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
    };
  }, []);

  const updateMqtt = (data, key = '') => {
    //监听运行指标mqtt
    if (key === `${prefix}${MQTT_KEY}` && data?.data?.length) {
      let obj = {};
      _.map(operationList || [], (n) => {
        obj[n.code] = n;
      });
      _.map(data?.data || [], (n) => {
        if (obj[n.code] && n.val) {
          obj[n.code] = { ...obj[n.code], ...n };
        }
      });
      let _operationList = Object.keys(obj).map((n) => {
        return obj[n];
      });
      setOperation(_operationList);
    }
  };

  const setOperationMqtt = () => {
    clientMqtt({ list: MQTT_LIST, deptNum, callBack: updateMqtt.bind(this), prefix });
  };

  useEffect(() => {
    if (!isLoading) {
      setOperationMqtt(); //初始化监听运行指标mqtt
    }
  }, [isLoading]);

  useEffect(() => {
    //监听功率曲线mqtt
    if (type === WIDGET_ENUM.WIDGET_LOAD_FORE) {
      setLoding(false);
      setPowerCurve(Message[type]);
    }
  }, [Message]);

  const keyRef = useRef(null);
  const tabsChangeFn = (t) => {
    //右侧tabs切换
    if (keyRef.current !== t) {
      //防止tabs重复点击
      setTab(t);
      if (t === WIDGET_ENUM.WIDGET_OPER_MESG) {
        //运行指标
        getRequest(t);
        setOperationMqtt(); //监听运行指标mqtt
      } else if (t === WIDGET_ENUM.WIDGET_LOAD_FORE) {
        //功率曲线
        clearMqtt({ list: MQTT_LIST, prefix });
        setPowerCurve(Message[t]);
      } else {
        //运行指标和场站信息
        clearMqtt({ list: MQTT_LIST, prefix });
        getRequest(t);
      }
    }
    keyRef.current = t;
  };

  const getData = () => {
    if (tabsType === WIDGET_ENUM.WIDGET_OPER_MESG) {
      //运行指标
      return operationList;
    } else if (tabsType === WIDGET_ENUM.WIDGET_LOAD_FORE) {
      //功率曲线
      return powerCurve;
    } else {
      return stationList;
    }
  };
  return (
    <div className={styles.details_wrap}>
      {
        <Tabs
          brr={DATA_LIST}
          type={type}
          onChange={tabsChangeFn}
          data={getData()}
          isPadBottom={true}
          isLoading={isLoading}
          errorMsg={errorMsg}
        />
      }
    </div>
  );
}

const checkoutPropTypes = {
  data: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  isLoading: PropTypes.bool,
  errorMsg: PropTypes.string,
};

OperatingIndex.propTypes = checkoutPropTypes;
PowerCurve.propTypes = checkoutPropTypes;
StationMessage.propTypes = checkoutPropTypes;

SecondDetails.propTypes = {
  ComProps: PropTypes.object,
  deptNum: PropTypes.string,
  Message: PropTypes.object,
  deptId: PropTypes.number,
  type: PropTypes.string,
};

export default connect(({ centralized, airforce }) => {
  const { deptNum = '', deptId = 0 } = centralized;
  const { Message = '' } = airforce;
  return { deptNum, Message, deptId };
})(SecondDetails);
