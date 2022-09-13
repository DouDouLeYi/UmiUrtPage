import React, { useEffect, Fragment } from 'react';
import { useReactive, useUpdateEffect, useMap } from 'ahooks';
import { Tabs, Spin, Tooltip } from 'antd';
import { WIDGET_ENUM } from '@/pages/EnergyScreenMonitoring/Side/helper';
import RealTimeDataTwo from './RealTimeDataTwo';
import WorkFollowTwo from './WorkFollowTwo';
import PropertyMessageTwo from './PropertyMessageTwo';
import { HttpCode } from '#/utils/contacts';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getChildAsset, getFanImgAndAssetPart, getDeviceList } from '@/services/monitoring';
import { getChildBatAsset, getChildAllOneAsset } from '@/services/energyStorageDeviceMonitoring';
import { EQUIPMENT_STATUS_INFO, EQUIPMENT_STATUS_ENUM } from '@/pages/helper';
import { connect } from 'dva';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { isEmpty } from '@/pages/PhotovoltaicPV/helper';
import PropTypes from 'prop-types';
import _ from 'lodash';
import { ImageRes } from '@/assets/img/control/index';
import {
  EQUIPMENT_ENUM,
  BATTERIES_ENUM,
  BATTERIES_STATUS_ENUM,
  BREAKER_STATUS_ENUM,
  THIRD_CLASS,
} from '@/pages/EnergyScreenMonitoring/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { energyIconUrl, clientMqtt, clearMqtt } from '@/pages/helper';
import styles from './style.less';
const MyIcon = createFromIconfontCN({ scriptUrl: energyIconUrl });
const { TabPane } = Tabs;
import { getDvaApp } from 'umi';
import { DEVICE_MODEL } from './helper';
import { useState } from 'react';

//子设备列表单个组件
function ListAloneCom({ assetInfo, listInfo, equipmentClick, selectIndex }) {
  const { assetNum = '', status = 'run' } = assetInfo;
  const getStyle = () => (selectIndex !== assetNum && selectIndex !== null ? 'notSelect' : null);
  const getShutDownStyle = () =>
    selectIndex !== assetNum && selectIndex !== null ? 'notShutDownStyle' : 'shutDownStyle'; //停机的状态，特殊处理

  return (
    <div
      className={`${styles.alone_wrap} ${
        status === EQUIPMENT_STATUS_ENUM.ENUM_SHUTDOWN
          ? styles[getShutDownStyle()]
          : styles[getStyle()]
      }`}
      style={{ borderColor: `${EQUIPMENT_STATUS_INFO[status]?.statusColor}` }}
      onClick={() => equipmentClick(assetInfo)}
    >
      <div className={styles.alone_wrap_top}>
        <p>{assetInfo.assetName}</p>
        <div
          style={{
            backgroundColor: `${EQUIPMENT_STATUS_INFO[status]?.bgColor}${EQUIPMENT_STATUS_INFO[status]?.opacity}`,
          }}
          className={styles.statusStyle}
        >
          <span
            style={{
              color: EQUIPMENT_STATUS_INFO[assetInfo[listInfo[0]?.key]?.chargestatus]?.color,
              // color: '#30D485',
            }}
          >
            {assetInfo[listInfo[0].key]?.battary_run || ''}
            {/* {'运行'} */}
          </span>
        </div>
      </div>
      <div className={styles.alone_wrap_botm}>
        {listInfo?.slice(1)?.map((item, index) => {
          return (
            <div key={index}>
              <p>
                {item.name}({item.unit})
              </p>
              <p>{isEmpty(assetInfo[item.key] || '')}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

ListAloneCom.propTypes = {
  data: PropTypes.object,
  clickFun: PropTypes.func,
  doubleClick: PropTypes.func,
  selectIndex: PropTypes.oneOfType([PropTypes.object, PropTypes.number]),
};

//电芯单个组件
function BatteriesCom({ type, data, batteryType }) {
  return (
    <Fragment>
      <Tooltip placement="top" title={data?.assetName || ''}>
        {type === '数值' ? (
          <div
            style={{ backgroundColor: BATTERIES_STATUS_ENUM[data.status].color }}
            className={styles.numCom}
          />
        ) : (
          <div
            style={{
              color: BATTERIES_STATUS_ENUM[data.status].color,
              borderColor: BATTERIES_STATUS_ENUM[data.status].color,
            }}
            className={styles.viewCom}
          >
            <span>{data[batteryType] || ''}</span>
          </div>
        )}
      </Tooltip>
    </Fragment>
  );
}
BatteriesCom.propTypes = {
  type: PropTypes.string,
  value: PropTypes.string,
};

/**
 *
 * @param changeCrumbs //更改面包屑的方法
 * @param crumbsItem //面包屑子元素
 * @param type //tab选中类型
 * @param firstEquipment //选中的设备运行状态
 * @param titleData //二级弹窗的标题所有数据
 *
 */
function EquipmentSecondLevel({
  changeCrumbs,
  crumbsItem,
  type,
  firstEquipment,
  titleData,
  crumbsArr = [],
  paramData,
}) {
  const [batteriesLoading, setBatteriesLoading] = useState(false);
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode ?? '';
  const DATA_LIST = [
    {
      name: '实时数据',
      key: WIDGET_ENUM.WIDGET_REAL_TIME,
      Comp: RealTimeDataTwo,
    },
    {
      name: '故障告警提醒',
      key: WIDGET_ENUM.WIDGET_WORK_FOLLOW,
      Comp: WorkFollowTwo,
    },
    {
      name: '资产信息',
      key: WIDGET_ENUM.WIDGET_PROP_MESG,
      Comp: PropertyMessageTwo,
    },
  ];

  const [mapObj] = useMap(); //存储map数据格式
  let [batteryMap] = useMap(); //存储电池系统

  var timeOut = null;
  let MQTTRunning = false,
    MQTTTime = null;
  const state = useReactive({
    loading: true,
    imgLoading: false,
    tabType: type,
    titleEquipment: firstEquipment, //标题父级设备状态
    firstEquipment, //保存首页面选中的单个设备
    equipmentData: firstEquipment, //单击子设备发生改变，获取当前设备信息，控制着设备刷新
    getChildEquipment: firstEquipment, //双击子设备，获取当前设备信息
    codeArr: [],
    crumbsArr, //面包屑数组
    _time: 500,
    mapObj: new window.Map(), //渲染更新render
    tabStyle: {}, //选项卡样式
    selectIndex: null, //判断列表子组件是否选中
    batteryCodeArr: [], //电池系统code码
    batteriesType: '数值', //视图类型： 0：数值，1：视图
    batteryArr: [], //存储电芯数据
    batteryType: BATTERIES_ENUM.VOLTAGE.code, //电芯类型默认是电压
    all_in_oneArr: [], //一体机设备列表
    select_all_in_one: '', //选中的一体机设备
    all_in_oneChildren: [], //一体机子设备集合
    upData: 0,
    assetImgUrl: '',
  });

  const prefix = 'mainChilDequipment',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_ASSET_INFO];

  /**
   * @description: 图片注释
   * @return {*}
   */
  const getTabStyle = () => {
    //如果有子设备列表
    state.tabStyle =
      state.codeArr?.length || state.batteryCodeArr?.length
        ? { width: '60%', marginLeft: 0, marginRight: 0 } //如果tabs切换到工作跟踪
        : { width: '50%', marginLeft: '25%', marginRight: 0 };

    const isWorkFollow = state.tabType === WIDGET_ENUM.WIDGET_WORK_FOLLOW; //判断是否是工作跟踪
    // state.codeArr?.length 判断是否有子集
    state.tabPaneStyle =
      state.codeArr?.length || state.batteryCodeArr?.length
        ? { width: isWorkFollow ? '100%' : '60%', marginLeft: 0, marginRight: 0 }
        : {
            width: isWorkFollow ? '74.5%' : '50%',
            marginLeft: '25%',
            marginRight: 0,
          };
  };

  const newRrquest = async (obj, isLoading = true) => {
    state.loading = isLoading;
    state.imgLoading = isLoading ? false : true;
    state.selectIndex = null;
    state.codeArr = []; //清空之前子设备列表
    mapObj.clear(); //清空之前子设备列表
    state.batteryCodeArr = []; //清空之前电芯设备code码
    batteryMap.clear(); //清空之前子电芯设备列表
    const { assetNum, thirdClass, deptNum } = obj;
    const [res, res1] = await Promise.all([
      getFanImgAndAssetPart(assetNum),
      getDeviceList({
        assetNum,
        menuCode,
        thirdClass,
        deptNum,
      }),
    ]);
    if (res?.statusCode === HttpCode.SUCCESS && res1?.statusCode === HttpCode.SUCCESS) {
      state.assetImgUrl = res?.data?.fanImgUrl ?? '';
      const dataList = res1?.dataList?.[0]?.data ?? [];
      // console.log(dataList, '----dataList');
      _.forEach(dataList ?? [], ({ deviceData = {}, listInfo = [] }) => {
        mapObj.set(deviceData.assetNum, {
          assetInfo: { ...deviceData, status: deviceData.manageStatus },
          listInfo,
        });
      });
      const _data = (res?.data?.partList ?? []).map((v) => {
        const data = dataList?.find((o) => o?.deviceData?.thirdclass === v.partCode) ?? {};
        return {
          ...v,
          assetName: v.partName,
          assetNum: data?.deviceData?.assetNum ?? '',
          assetType: data?.deviceData?.deviceModel ?? '',
        };
      });
      state.all_in_oneArr = _data;
      state.all_in_oneChildren = _.map(_data, (item) => {
        return item.assetType;
      });
      state.codeArr = _data;
      state.tabStyle = { width: '70%', marginLeft: 0, marginRight: 0 };
    }

    getTabStyle();
    state.loading = false;
    state.imgLoading = false;
  };

  const request = async (obj, isLoading = true) => {
    state.loading = isLoading;
    state.imgLoading = isLoading ? false : true;
    state.selectIndex = null;
    state.codeArr = []; //清空之前子设备列表
    mapObj.clear(); //清空之前子设备列表
    state.batteryCodeArr = []; //清空之前电芯设备code码
    batteryMap.clear(); //清空之前子电芯设备列表
    const { assetNum, assetType } = obj;
    if (assetType === EQUIPMENT_ENUM.battery_system || assetType === 'ALL_IN_ONE_BATTERY') {
      //电池系统
      const response = await getChildBatAsset({
        assetNum,
        systemType: assetType,
        viewId: 2,
      });
      _.forEach(response?.data || [], (item) => {
        batteryMap.set(item.assetNum, { ...(batteryMap.get(item.assetNum) || {}), ...item });
        if (item.code === state.batteryType) {
          state.batteryCodeArr.push(item.assetNum);
        }
      });
      state.batteryArr = [...(response?.data || [])]; //用于电芯状态进行筛选
    } else if (assetType === EQUIPMENT_ENUM.all_in_one) {
      //一体机
      const response = await getChildAllOneAsset({
        assetNum,
        systemType: assetType,
        viewId: 2,
      });
      const _data = response?.data || [];
      state.all_in_oneArr = _data;
      state.all_in_oneChildren = _.map(_data, (item) => {
        return item.assetType;
      });
      state.codeArr = _data;
    } else {
      // 请求图片 注释
      const response = await getChildAsset(URL_REQUEST_ENUM.ENERGYSTORAGE, {
        assetNum,
        systemType: assetType,
        viewId: 2,
      });
      if (response?.statusCode === HttpCode.SUCCESS) {
        response.data &&
          _.forEach(response.data[0]?.dataList || [], ({ assetInfo = {}, listInfo = [] }) => {
            mapObj.set(assetInfo.assetNum, { assetInfo, listInfo });
            state.codeArr.push(assetInfo.assetNum);
          });
        state.tabStyle = { width: '70%', marginLeft: 0, marginRight: 0 };
        state.assetImgUrl = response?.data[0]?.assetImgUrl || '';
      }
    }
    getTabStyle();
    state.loading = false;
    state.imgLoading = false;
  };
  const setMqtt = (mqttData) => {
    const { equipmentData } = state;
    _.forEach(mqttData, ({ dataList = [], deptNum = '' }) => {
      if (deptNum === equipmentData.deptNum) {
        //判断是当前场站
        _.forEach(dataList, ({ code = '', value = '', assetNum = '', description = '' }) => {
          if (state.batteryCodeArr.includes(assetNum)) {
            batteryMap.set(assetNum, { ...batteryMap.get(assetNum), [code]: value });
            if (MQTTRunning) {
              return;
            }
            MQTTRunning = true;

            MQTTTime = setTimeout(async () => {
              state.upData += 1;

              MQTTRunning = false;
              clearTimeout(MQTTTime);
              MQTTTime = null;
            }, 500);
          }
          if (state.codeArr.includes(assetNum)) {
            //在当前页面子设备列表包含推过来的设备
            if (code === 'status') {
              mapObj.set(assetNum, {
                assetInfo: {
                  ...mapObj.get(assetNum).assetInfo,
                  [code]: value,
                  statusDesc: description,
                  statusTag: { status: value, statusDesc: description },
                },
                listInfo: mapObj.get(assetNum).listInfo,
              });
            } else if (code === 'battary_run') {
              mapObj.set(assetNum, {
                assetInfo: {
                  ...mapObj.get(assetNum).assetInfo,
                  [code]: value,
                },
                listInfo: mapObj.get(assetNum).listInfo,
              });
            } else {
              mapObj.set(assetNum, {
                assetInfo: { ...mapObj.get(assetNum).assetInfo, [code]: value },
                listInfo: mapObj.get(assetNum).listInfo,
              });
            }
            state.mapObj = new window.Map([...mapObj]);
          } else {
            //不包含有可能推送的的父级设备
            if (code === 'status') {
              //首先判断推送过来是状态
              if (assetNum === state.titleEquipment.assetNum) {
                //更改左上角父级设备状态
                state.titleEquipment = {
                  ...state.titleEquipment,
                  status: value,
                  statusDesc: description,
                };
              } else {
                //更改面包屑数组父级设备状态
                state.crumbsArr = _.map(state.crumbsArr, (item) => {
                  let _item = { ...(item || {}) };
                  if (item.id === assetNum) {
                    _item = {
                      ...item,
                      data: { ...item.data, status: value, statusDesc: description },
                    };
                  }
                  return _item;
                });
                changeCrumbs([...state.crumbsArr]);
              }
            }
            if (code === 'battary_run') {
              //首先判断推送过来是状态
              if (assetNum === state.titleEquipment.assetNum) {
                //更改左上角父级设备状态
                state.titleEquipment = {
                  ...state.titleEquipment,
                  battary_run: value,
                };
              } else {
                //更改面包屑数组父级设备状态
                state.crumbsArr = _.map(state.crumbsArr, (item) => {
                  let _item = { ...(item || {}) };
                  if (item.id === assetNum) {
                    _item = {
                      ...item,
                      data: { ...item.data, battary_run: value },
                    };
                  }
                  return _item;
                });
                changeCrumbs([...state.crumbsArr]);
              }
            }
          }
        });
      }
    });
  };

  const monitorMqtt = () => {
    //监听mqtt
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  useEffect(() => {
    // request(state.equipmentData);
    newRrquest(state.equipmentData);
    monitorMqtt();
    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
      mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_ASSET_INFO.key}Reconnect`);
    };
  }, []);

  useUpdateEffect(() => {
    //监听面包屑点击
    const { id, data } = crumbsItem;
    let { equipmentData } = state;
    let _crumbsArr = [...(state.crumbsArr || [])];
    _crumbsArr = _crumbsArr.splice(
      _.findIndex(_crumbsArr, (item) => item.id === id) + 1,
      _crumbsArr.length,
    ); //删除面包屑渲染的数组

    state.crumbsArr = [...(_crumbsArr || [])];
    if (id !== equipmentData.assetNum) {
      //点击当前的面包屑不调用接口
      state.titleEquipment = { ...data }; //标题回填
      state.equipmentData = { ...data }; //回填父级设备数据
      state.getChildEquipment = { ...data }; //回填父级设备数据
      mapObj.clear();
      // request({ ...data });
      newRrquest({ ...data });
    }
  }, [crumbsItem]);

  useUpdateEffect(() => {
    //监听标题点击
    if (titleData?.firstEquipment?.assetNum !== state.equipmentData.assetNum) {
      //如果点击的标题是当前的设备不调用接口
      let _crumbsArr = [...(state.crumbsArr || [])];
      _crumbsArr = _crumbsArr.splice(0, _crumbsArr.length); //全部删除面包屑渲染的数组
      state.crumbsArr = [...(_crumbsArr || [])];
      state.equipmentData = { ...titleData?.firstEquipment }; //回填首页父级设备
      state.getChildEquipment = { ...titleData?.firstEquipment }; //回填首页父级设备
      state.titleEquipment = { ...titleData?.firstEquipment }; //左上角设备是首页父级设备
      mapObj.clear();
      // request({ ...titleData?.firstEquipment });
      newRrquest({ ...titleData?.firstEquipment });
    }
  }, [titleData]);

  var count = 0;

  const equipmentDoubleClick = async (data) => {
    //双击左侧列表子集请求
    state.selectIndex = null; //进入新的子设备列表，清空选中样式

    const { assetName = '', assetNum = '' } = data;
    let _crumbsArr = [...(state.crumbsArr || [])];

    state.titleEquipment = data;
    clearTimeout(timeOut);
    state.equipmentData = data;
    state.getChildEquipment = data;

    if (_crumbsArr.length === 0) {
      _crumbsArr[0] = { name: assetName, id: assetNum, data };
    } else {
      if (data.assetType === _crumbsArr[_crumbsArr.length - 1].data.assetType) {
        //相同设备替换
        _crumbsArr[_crumbsArr.length - 1] = { name: assetName, id: assetNum, data };
      } else {
        //不相同设备面包屑增加
        _crumbsArr.push({ name: assetName, id: assetNum, data });
      }
    }
    changeCrumbs([..._crumbsArr]);
    getTabStyle();
    // request(data);
    newRrquest(data);
  };

  const equipmentClick = (data) => {
    //左侧列表设备点击触发
    count++;
    timeOut = setTimeout(() => {
      const { equipmentData } = state;
      const { assetName = '', assetNum = '' } = data;
      let _crumbsArr = [...(state.crumbsArr || [])];
      if (count === 1) {
        if (assetNum === equipmentData.assetNum) {
          //点击相同的设备
          _crumbsArr = _crumbsArr.splice(_crumbsArr.length - 1, 1); //删除面包屑路径最后一个值
          if (_crumbsArr.length > 0) {
            //如果面包屑数组有值的话
            state.equipmentData = _crumbsArr[_crumbsArr.length - 1].data; //取面包屑数组最后一项 给当前选中的设备赋值
          } else {
            state.equipmentData = state.firstEquipment; //取首页选中的父级设备
          }
        } else {
          //不相同设备
          if (!_crumbsArr.length) {
            //第一次点击
            _crumbsArr[0] = { name: assetName, id: assetNum, data };
          } else {
            if (data.assetType === _crumbsArr[_crumbsArr.length - 1].data.assetType) {
              //相同设备替换
              _crumbsArr[_crumbsArr.length - 1] = { name: assetName, id: assetNum, data };
            } else {
              //不相同设备，父级面包屑数组增加
              _crumbsArr.push({ name: assetName, id: assetNum, data });
            }
          }
          state.equipmentData = _.cloneDeep(data);
        }
        state.crumbsArr = [..._crumbsArr];
        changeCrumbs([..._crumbsArr]);
        state.selectIndex = state.selectIndex === data.assetNum ? null : data.assetNum;
      } else {
        clearTimeout(timeOut); // 清除第一个单击事件
        equipmentDoubleClick(data);
        count = 0;
      }
    }, state._time);
  };

  const handleType = (data) => {
    //处理电芯类型
    const { code } = data;
    if (state.batteryType !== code) {
      state.batteryCodeArr = [];
      state.batteryType = code;
      _.forEach(state.batteryArr, (item) => {
        if (item.code === code) {
          state.batteryCodeArr.push(item.assetNum);
        }
      });
    }
  };

  const handle_all_in_one = async (data) => {
    //一体机子设备点击
    if (state.select_all_in_one === data.assetType) {
      state.select_all_in_one = '';
      state.equipmentData = { ...state.firstEquipment };
    } else {
      state.select_all_in_one = data.assetType;
      state.equipmentData = {
        deptNum: state.equipmentData?.deptNum || '',
        ...data,
        homeAssetNum: state?.firstEquipment?.assetNum ?? '',
      };
    }
    if ([DEVICE_MODEL.BATTERY_SYSTEM].includes(data.assetType)) {
      // request(data, false);
      // newRrquest(data, false);
      state.batteryCodeArr = []; //清空之前电芯设备code码
      const res = await getDeviceList({
        assetNum: data.assetNum,
        menuCode,
        thirdClass: data.partCode,
        deptNum: state.equipmentData?.deptNum || '',
      });
      if (res?.statusCode === HttpCode.SUCCESS) {
        state.batteryArr = [];
        state.batteryCodeArr = [];
        batteryMap.clear();
        setBatteriesLoading(true);
        const data = res?.dataList?.[0]?.data ?? [];
        const BATTERIES_ENUM_values = Object.values(BATTERIES_ENUM) ?? [];
        for (let i = 0; i < data.length; i++) {
          for (let j = 0; j < BATTERIES_ENUM_values.length; j++) {
            const pData = {
              ...data[i].deviceData,
              code: BATTERIES_ENUM_values[j].code,
              name: BATTERIES_ENUM_values[j].name,
              voltage: data[i]?.deviceData?.[BATTERIES_ENUM_values[j].code] ?? null,
              status: data[i].deviceData.manageStatus,
            };
            if (data[i]?.deviceData?.[BATTERIES_ENUM_values[j].code]) {
              new Promise((resolve) => setTimeout(resolve));
              batteryMap.set(data[i].deviceData.assetNum, {
                ...(batteryMap.get(data[i].deviceData.assetNum) ?? {}),
                ...pData,
              });
              state.batteryArr.push(pData);
            }
          }
          state.batteryCodeArr.push(data[i].deviceData.assetNum);
        }
        setBatteriesLoading(false);
      }
    }
  };

  const renderBatterySystem = (isShowImg = true) => {
    return (
      <Fragment>
        {isShowImg ? (
          <div className={styles.equipment_photo}>
            <img src={ImageRes.pcs} />
          </div>
        ) : null}
        <div className={styles.leftList_wrap_batteriesWrap}>
          <div className={styles.leftList_wrap_batteriesWrap_screen_box}>
            <div>
              <font>电芯数据</font>
              <p
                onClick={() => {
                  state.batteriesType = state.batteriesType === '数值' ? '视图' : '数值';
                }}
              >
                <MyIcon type="icon-Vector" />
                {state.batteriesType}
              </p>
            </div>
            <ul>
              {Object.values(BATTERIES_ENUM).map((item, index) => (
                <li
                  className={state.batteryType === item?.code ? styles.onSelect : null}
                  key={index}
                  onClick={() => handleType(item)}
                >
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
          <Spin spinning={batteriesLoading}>
            {batteriesLoading ? null : (
              <div className={styles.leftList_wrap_batteriesWrap_content}>
                {state.batteryCodeArr.map((item, index) => (
                  <Fragment key={index}>
                    <BatteriesCom
                      type={state.batteriesType}
                      data={batteryMap?.get(item) || {}}
                      batteryType={state.batteryType}
                    />
                  </Fragment>
                ))}
              </div>
            )}
          </Spin>
          <ul>
            {Object.values(BATTERIES_STATUS_ENUM).map((item, index) => (
              <li key={index}>
                <p style={{ backgroundColor: item.color }} />
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </Fragment>
    );
  };

  const handleGetComponent = () => {
    //处理子设备列表结构
    const { thirdClass } = state.getChildEquipment;
    // console.log(EQUIPMENT_ENUM, '-----------EQUIPMENT_ENUM');
    switch (thirdClass) {
      case THIRD_CLASS.all_in_one: //一体机
        return (
          <div className={styles.all_in_one_wrap}>
            {state.all_in_oneArr.map((item) => {
              return (
                <div
                  className={styles[item.assetType]}
                  key={item.assetNum}
                  style={{
                    top: item?.topDistance ?? null,
                    bottom: item?.bottomDistance ?? null,
                    left: item?.leftDistance ?? null,
                  }}
                >
                  <p
                    className={item.assetType === state.select_all_in_one ? styles.selectStyle : ''}
                    onClick={() => handle_all_in_one(item)}
                  >
                    {item?.assetName || ''}
                  </p>
                  <div />
                </div>
              );
            })}
            <img src={ImageRes.all_in_onemachine} />
          </div>
        );
      default:
        //pcs设备列表
        return (
          <Fragment>
            <h1>
              <font>{state.equipmentData?.assetName || ''}</font>
              <p>
                {(state.firstEquipment?.childAssetList || []).map((item, index) => (
                  <span key={index} style={{ backgroundColor: BREAKER_STATUS_ENUM[item.status] }} />
                ))}
              </p>
            </h1>
            <div className={`${styles.leftList_wrap_botm} ${styles.normal}`}>
              {state.codeArr.map((item, index) => {
                const { assetInfo = {}, listInfo } = mapObj.get(item) || {};
                return (
                  <Fragment key={index}>
                    <ListAloneCom
                      assetInfo={assetInfo}
                      listInfo={listInfo}
                      equipmentClick={equipmentClick}
                      selectIndex={state.selectIndex}
                    />
                  </Fragment>
                );
              })}
            </div>
          </Fragment>
        );
    }
    // switch (assetType) {
    //   case EQUIPMENT_ENUM.pcs: //电池系统设备列表
    //     return (
    //       <Fragment>
    //         <div className={styles.equipment_photo}>
    //           <img src={state.assetImgUrl} />
    //         </div>
    //         <div className={styles.leftList_wrap_botm}>
    //           {state.codeArr.map((item, index) => {
    //             const { assetInfo, listInfo } = mapObj.get(item);
    //             return (
    //               <Fragment key={index}>
    //                 <ListAloneCom
    //                   assetInfo={assetInfo}
    //                   listInfo={listInfo}
    //                   equipmentClick={equipmentClick}
    //                   selectIndex={state.selectIndex}
    //                 />
    //               </Fragment>
    //             );
    //           })}
    //         </div>
    //       </Fragment>
    //     );
    //   case EQUIPMENT_ENUM.battery_system: //电芯设备列表
    //     renderBatterySystem();
    //   case EQUIPMENT_ENUM.all_in_one: //一体机
    //     return (
    //       <div className={styles.all_in_one_wrap}>
    //         {state.all_in_oneArr.map((item) => {
    //           return (
    //             <div className={styles[item.assetType]} key={item.assetNum}>
    //               <p
    //                 className={item.assetType === state.select_all_in_one ? styles.selectStyle : ''}
    //                 onClick={() => handle_all_in_one(item)}
    //               >
    //                 {item?.assetName || ''}
    //               </p>
    //               <div />
    //             </div>
    //           );
    //         })}
    //         <img src={ImageRes.all_in_onemachine} />
    //       </div>
    //     );
    //   default:
    //     //pcs设备列表
    //     return (
    //       <Fragment>
    //         <h1>
    //           <font>{state.equipmentData?.assetName || ''}</font>
    //           <p>
    //             {(state.firstEquipment?.childAssetList || []).map((item, index) => (
    //               <span key={index} style={{ backgroundColor: BREAKER_STATUS_ENUM[item.status] }} />
    //             ))}
    //           </p>
    //         </h1>
    //         <div className={`${styles.leftList_wrap_botm} ${styles.normal}`}>
    //           {state.codeArr.map((item, index) => {
    //             const { assetInfo = {}, listInfo } = mapObj.get(item) || {};
    //             return (
    //               <Fragment key={index}>
    //                 <ListAloneCom
    //                   assetInfo={assetInfo}
    //                   listInfo={listInfo}
    //                   equipmentClick={equipmentClick}
    //                   selectIndex={state.selectIndex}
    //                 />
    //               </Fragment>
    //             );
    //           })}
    //         </div>
    //       </Fragment>
    //     );
    // }
  };

  const tabsChange = (_type) => {
    state.tabType = _type;
    //如果有子设备列表
    getTabStyle();
  };

  return (
    <div className={styles.second_level}>
      <div className={styles.operation}>
        <span
          style={{
            backgroundColor:
              EQUIPMENT_STATUS_INFO[state.titleEquipment?.status || 'run'].statusColor,
          }}
        />
        {state.titleEquipment.statusDesc}
        <div
          style={{
            backgroundColor: `${
              EQUIPMENT_STATUS_INFO[state.titleEquipment?.chargeStatusTag?.chargestatus || 'charge']
                ?.bgColor
            }${
              EQUIPMENT_STATUS_INFO[state.titleEquipment?.chargeStatusTag?.chargestatus || 'charge']
                ?.opacity
            }`,
          }}
          className={styles.charge_style}
        >
          <font
            style={{
              color:
                EQUIPMENT_STATUS_INFO[
                  state.titleEquipment?.chargeStatusTag?.chargestatus || 'charge'
                ]?.color,
            }}
          >
            {state.titleEquipment?.chargeStatusTag?.battary_run || ''}
          </font>
        </div>
      </div>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spin_wrap} />
      ) : (
        <Fragment>
          <div className={styles.second_level_botm}>
            {(
              state.equipmentData?.assetType === DEVICE_MODEL.BATTERY_SYSTEM ||
              state.equipmentData?.assetType === EQUIPMENT_ENUM.all_in_one
                ? true
                : state.codeArr?.length || state.batteryCodeArr?.length
            ) ? (
              <div className={styles.leftList_wrap}>
                {handleGetComponent()}
                {state.imgLoading ? (
                  <Spin spinning={state.imgLoading} className={styles.spin_wrap} />
                ) : state.equipmentData?.assetType === DEVICE_MODEL.BATTERY_SYSTEM ? (
                  renderBatterySystem(false)
                ) : null}
              </div>
            ) : null}
            <div className={styles.rightTab_wrap}>
              {[EQUIPMENT_ENUM.all_in_one, ...state.all_in_oneChildren].includes(
                state.equipmentData.assetType,
              ) ? (
                <h1>
                  {state.all_in_oneChildren.includes(state.equipmentData.assetType) ? (
                    <Fragment>
                      <p
                        onClick={() => {
                          (state.select_all_in_one = ''),
                            (state.equipmentData = state.firstEquipment);
                        }}
                      >
                        {state.firstEquipment.assetName}
                        <font>/</font>
                      </p>
                      <span>{state.equipmentData.assetName}</span>
                    </Fragment>
                  ) : null}
                </h1>
              ) : null}
              <Tabs
                type="card"
                onChange={tabsChange}
                activeKey={state.tabType}
                tabBarStyle={state.tabStyle}
              >
                {DATA_LIST.map((val) => {
                  const ItemComponent = val?.Comp;
                  return (
                    <TabPane
                      tab={val.name}
                      key={val?.key}
                      style={state.tabPaneStyle} //工作跟踪宽度100%
                      className={styles.tabPane_wrap}
                    >
                      <ItemComponent
                        equipmentData={state.equipmentData}
                        tabType={state.tabType}
                        paramData={paramData}
                      />
                    </TabPane>
                  );
                })}
              </Tabs>
            </div>
          </div>
        </Fragment>
      )}
    </div>
  );
}

EquipmentSecondLevel.propTypes = {
  type: PropTypes.string,
  changeCrumbs: PropTypes.func,
  crumbsItem: PropTypes.object,
  firstEquipment: PropTypes.object,
  titleData: PropTypes.object,
  crumbsArr: PropTypes.array,
};

export default connect(({ PhotovoltaicTVMqtt }) => ({
  firstEquipment: PhotovoltaicTVMqtt.firstEquipment, //首页选中的设备信息
}))(EquipmentSecondLevel);
