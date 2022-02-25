import React, { useEffect, useState, Fragment, useRef, memo } from 'react';
import { boosterStationRealTimeData, getFindParts } from '@/services/centralized';
import { HttpCode } from '#/utils/contacts';
import { Spin } from 'antd';
import Tabs from '@/components/Tabs';
import BoderList from '@/components/List/BoderList';
import { WIDGET_ENUM } from '@/pages/Centralized/components/Widget/helper';
import PropTypes from 'prop-types';
import Empty from '#/components/Empty/index';
import EventFlow from '@/pages/Centralized/AirForce/components/EventFlow';
import { ImageRes } from '@/assets/img/control/index';
import { useUpdateEffect, useDebounceFn } from 'ahooks';
import { env } from '@/pages/Centralized/helper';
import { OPESTATUS_OBJ } from '@/pages/Centralized/AirForce/components/FanDetail/helper';
import { mqttCentre } from '#/utils/mqttCentre';
import styles from './style.less';
import _ from 'lodash';
//实时数据
function realTimeData({ data, isLoading, errorMsg }) {
  return <BoderList arr={data} showBorder={true} isLoading={isLoading} errorMsg={errorMsg} />;
}

//工作跟踪组件
/*eslint-disable*/
const Work = memo(function ({ partStatus, globalProps, isWork }) {
  const [eventSelectData, setEventSelectData] = useState(globalProps._eventSelectData);
  const [flag, setFlag] = useState(true);
  useEffect(() => {
    if (isWork) {
      setFlag(false);
    }
  }, [isWork]);

  // if (isLoading) return <div className={styles.spinBoxTwo}><Spin /></div>

  const changeUpdate = (obj) => {
    setFlag(false);
    setEventSelectData(obj);
  };
  return partStatus === 'ShengYaZhan' ? (
    <EventFlow
      {...globalProps}
      _props={{ ...globalProps._props, id: flag ? globalProps._props.id : 0 }}
      _eventSelectData={eventSelectData}
      sendEventSelectData={changeUpdate}
    />
  ) : (
    <div className={styles.work_empty}>
      <div style={{ width: '60%' }}>
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      </div>
      <div style={{ width: '40%' }}></div>
    </div>
  );
});
/*eslint-disable*/

//资产信息
function propertyInformation() {
  return (
    <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
  );
}

const DATA_LIST = [
  {
    name: '实时数据',
    key: WIDGET_ENUM.WIDGET_REAL_TIME,
    Comp: realTimeData,
  },
  {
    name: '工作跟踪',
    key: WIDGET_ENUM.WIDGET_WORK_TAIL,
    Comp: Work,
  },
  {
    name: '资产信息',
    key: WIDGET_ENUM.WIDGET_PROP_MESG,
    Comp: propertyInformation,
  },
];

let keyTime = null,
  prefix = 'boosterStation';
export default function BoosterStationModal(props) {
  const { type, _otherParams, _eventSelectData, _props } = props;
  const { deptNum } = _otherParams;
  const crumbs = { partsNum: 'ShengYaZhan', partsName: '', crumbsName: '' };
  const [assemblyData, setAssembly] = useState([]); //左侧部件数据
  const [partError, setPartError] = useState('暂无数据'); //左侧部件报错信息
  const [tabType, setTabs] = useState(type); //右边tabs的type
  const [partData, setPart] = useState(crumbs); //控制左侧升压站切换
  const [realTimeData, setRealTime] = useState([]); //实时数据
  const [realMqtt, setRealMqtt] = useState(''); //实时数据mqtt监听
  const [propertyData] = useState([]); //资产信息数据
  const [isLoading, setLoading] = useState(true); //页面的loading
  const [PartLoading, setPLoading] = useState(true); //子部件的loading
  const [errorMsg, setError] = useState(''); //页面的报错信息
  const [isWork, setWork] = useState(false); //判断当前是否是工作跟踪

  // 升压站初始化参数
  const realtimeObject = {
    assetNum: _eventSelectData.assetNum,
    deptNum,
    equipmentType: 'BoosterStation',
  };

  useEffect(() => {
    getAssembly(); // 请求子部件
    if (type === WIDGET_ENUM.WIDGET_REAL_TIME) {
      //实时数据
      realTime(realtimeObject);
      realTimeMqtt();
    }
    return () => {
      mqttCentre.unsubscribe(keyTime);
      keyTime = null;
    };
  }, []);

  const realTimeMqtt = () => {
    //订阅连接实时数据mqtt
    keyTime = `${prefix}main`;
    mqttCentre.subscribe(keyTime, `${env}/web/${deptNum}/ShengYaZhan`, setRealMqtt.bind(this));
  };

  useUpdateEffect(() => {
    // 判断推送过来的mqtt是否在当前子部件上
    setLoading(false);
    let _mqttData = {};
    _.map(realMqtt?.data || [], (_d) => {
      _mqttData[_d?.code] = _d?.val || '-';
    });
    let _realMqtt = _.map(realTimeData || [], (_r) => {
      const _val = _mqttData[_r?.code];
      return _val ? { ..._r, val: _val } : { ..._r };
    });
    setRealTime(_realMqtt);
    // partData.partsNum === realMqtt.messageType && (setLoading(false), setRealTime(realMqtt.data))
  }, [realMqtt]);

  //实时数据请求
  const realTime = async (_data) => {
    const response = await boosterStationRealTimeData(_data);
    if (response && response.statusCode === HttpCode.SUCCESS) {
      setRealTime(response?.list);
    } else {
      setError(response?.message);
    }
    setLoading(false);
  };

  // 子部件获取
  const getAssembly = async () => {
    const response = await getFindParts(realtimeObject);
    if (response && response.statusCode === HttpCode.SUCCESS) {
      setAssembly(response?.partsList);
    } else {
      setPartError(response?.message);
    }
    setPLoading(false);
  };

  //左侧部件切换
  const partChange = useDebounceFn(
    (val) => {
      setLoading(true);
      if (tabType === WIDGET_ENUM.WIDGET_REAL_TIME) {
        //实时数据tabs
        mqttCentre.unsubscribe(keyTime);
        if (partData.partsNum === val.partsNum) {
          // 升压站
          realTimeMqtt();
          setPart(crumbs);
          realTime(realtimeObject);
        } else {
          keyTime = `${prefix}${val?.partsNum || ''}`;
          mqttCentre.subscribe(
            keyTime,
            `${env}/web/${deptNum}/${val?.partsNum || ''}`,
            setRealMqtt.bind(this),
          );
          setPart({ ...val, crumbsName: '升压站 / ' });
          realTime({
            assetNum: val?.assetNum,
            deptNum,
            partsCode: val?.partsNum,
          });
        }
      } else if (tabType === WIDGET_ENUM.WIDGET_WORK_TAIL) {
        //工作跟踪tabs
        partData.partsNum === val.partsNum
          ? setPart(crumbs)
          : (setWork(true), setPart({ ...val, crumbsName: '升压站 / ' }), setLoading(false));
      } else if (tabType === WIDGET_ENUM.WIDGET_PROP_MESG) {
        //资产信息tabs
        partData.partsNum === val.partsNum
          ? setPart(crumbs)
          : setPart({ ...val, crumbsName: '升压站 / ' });
      }
    },
    { wait: 300 },
  );

  //右侧tab切换
  const keyRef = useRef(null);
  const tabChange = (type) => {
    setWork(true);
    setLoading(true);
    setTabs(type);
    if (keyRef.current !== type) {
      if (type === WIDGET_ENUM.WIDGET_REAL_TIME) {
        //实时数据
        realTimeMqtt();
        partData.partsNum === 'ShengYaZhan'
          ? realTime(realtimeObject)
          : realTime({
              assetNum: partData?.assetNum,
              deptNum,
              partsCode: partData?.partsNum,
            });
      } else if (type === WIDGET_ENUM.WIDGET_WORK_TAIL) {
        //工作跟踪
        mqttCentre.unsubscribe(keyTime);
        keyTime = null;
        partData.partsNum === 'ShengYaZhan' ? null : setLoading(false);
      } else {
        mqttCentre.unsubscribe(keyTime);
        keyTime = null;
      }
    } else {
      setLoading(false);
    }
    keyRef.current = type;
  };

  //升压站点击
  const syzClick = () => {
    setPart(crumbs);
    if (partData.partsNum !== 'ShengYaZhan') {
      //先判断是否重复点击,在判断在那个tabs上
      setLoading(true);
      if (tabType === WIDGET_ENUM.WIDGET_REAL_TIME) {
        realTime(realtimeObject);
      }
    }
  };

  //获取数据
  const getData = () => {
    if (tabType === WIDGET_ENUM.WIDGET_REAL_TIME) {
      //实时数据
      return realTimeData;
    } else if (tabType === WIDGET_ENUM.WIDGET_WORK_TAIL) {
      //工作跟踪
      return null;
    } else {
      return propertyData;
    }
  };

  //获取子部件状态
  const partFun = () => {
    if (tabType === WIDGET_ENUM.WIDGET_WORK_TAIL && partData.partsNum === 'ShengYaZhan') {
      //工作跟踪
      return 'ShengYaZhan';
    }
    return null;
  };

  return (
    <Fragment>
      <div className={styles.operation}>
        <span style={{ backgroundColor: OPESTATUS_OBJ[_props?.state]?.color || '' }}></span>
        {_props?.realState || ''}
      </div>
      <div className={styles.booster_wrap}>
        <div className={styles.part_wrap}>
          <h1>
            <span
              className={
                partData.partsNum === 'ShengYaZhan' ? styles.syz_select : styles.syz_default
              }
              onClick={() => syzClick()}
            >
              升压站
            </span>
          </h1>
          <ul>
            {PartLoading ? (
              <Spin spinning={PartLoading} className={styles.spin_wrap} />
            ) : assemblyData.length ? (
              assemblyData.map((val) => (
                <li
                  className={val.partsNum === partData.partsNum ? styles.part_select : null}
                  onClick={() => partChange.run(val)}
                  key={val.partsNum}
                >
                  {val.partsName}
                </li>
              ))
            ) : (
              <Empty
                isBorder={false}
                isLight={true}
                icon={partError === '暂无数据' ? ImageRes.work_empty : ImageRes.system_error}
                description={partError}
              />
            )}
          </ul>
        </div>
        <div className={styles.wrap_tab}>
          <div className={styles.crumbs_wrap}>
            <font onClick={() => syzClick()}>{partData.crumbsName}</font>
            <span>{partData.partsName}</span>
          </div>
          <Tabs
            brr={DATA_LIST}
            onChange={tabChange}
            isPadBottom={true}
            type={type}
            isWidth={false}
            data={getData()}
            isLoading={isLoading}
            errorMsg={errorMsg}
            partStatus={partFun()}
            globalProps={{ ...props }}
            isWork={isWork}
          />
        </div>
      </div>
    </Fragment>
  );
}
realTimeData.propTypes = {
  data: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  isLoading: PropTypes.bool,
  errorMsg: PropTypes.string,
};
Work.propTypes = {
  data: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  changeUpdata: PropTypes.func,
  isLoading: PropTypes.bool,
  recordType: PropTypes.string,
  partStatus: PropTypes.string,
  globalProps: PropTypes.object,
  isWork: PropTypes.bool,
};
BoosterStationModal.propTypes = {
  secondaryHeadState: PropTypes.string,
  dispatch: PropTypes.func,
  eventSeletData: PropTypes.object,
  realState: PropTypes.string,
  state: PropTypes.string,
  globalProps: PropTypes.object,
  _otherParams: PropTypes.object,
  _eventSelectData: PropTypes.object,
  _props: PropTypes.object,
  type: PropTypes.string,
};
