import React, { useEffect, Fragment } from 'react';
import { useReactive, useUpdateEffect, useMap } from 'ahooks';
import { Tabs, Spin } from 'antd';
import { WIDGET_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import RealTimeDataTwo from './RealTimeDataTwo';
import WorkFollowTwo from './WorkFollowTwo';
import PropertyMessageTwo from './PropertyMessageTwo';
import { HttpCode } from '#/utils/contacts';
import { getChildAsset } from '@/services/monitoring';
import { EQUIPMENT_STATUS_INFO, EQUIPMENT_STATUS_ENUM, URL_REQUEST_ENUM } from '@/pages/helper';
import { connect } from 'dva';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM, isEmpty } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import PropTypes from 'prop-types';
import _ from 'lodash';
import styles from './style.less';
const { TabPane } = Tabs;

//列表单个组件
function ListAloneCom({ assetInfo, listInfo, equipmentClick, selectIndex }) {
  const { assetNum = '', assetType = '', status = 'run' } = assetInfo;
  const getStyle = () => (selectIndex !== assetNum && selectIndex !== null ? 'notSelect' : null);
  const getShutDownStyle = () =>
    selectIndex !== assetNum && selectIndex !== null ? 'notShutDownStyle' : 'shutDownStyle'; //停机的状态，特殊处理

  return (
    <Fragment>
      {/* 渲染组串设备 */}
      {assetType === 'GROUP_STRING' ? (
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
              <span style={{ color: EQUIPMENT_STATUS_INFO[status]?.color }}>
                {assetInfo?.statusDesc || ''}
              </span>
            </div>
          </div>
          <div className={styles.alone_wrap_botm}>
            {listInfo.map((item, index) => {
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
      ) : (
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
                style={{ color: EQUIPMENT_STATUS_INFO[assetInfo[listInfo[0].key]?.status]?.color }}
              >
                {assetInfo[listInfo[0].key]?.statusDesc || ''}
              </span>
            </div>
          </div>
          <div className={styles.alone_wrap_botm}>
            {listInfo.slice(1).map((item, index) => {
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
      )}
    </Fragment>
  );
}

ListAloneCom.propTypes = {
  data: PropTypes.object,
  clickFun: PropTypes.func,
  doubleClick: PropTypes.func,
  selectIndex: PropTypes.oneOfType([PropTypes.object, PropTypes.string]),
};

/**
 *
 * @param changeCrumbs //更改面包屑的方法
 * @param crumbsItem //面包屑子元素
 * @param type //tab选中类型
 * @param firstEquipment //选中的设备运行状态
 * @param titleData //二级弹窗的标题所有数据
 * @param crumbsArr //面包屑路径数组
 * @param paramData //首页传递给二级弹窗的数据，这里是工作跟踪故障选中的数据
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
  const DATA_LIST = [
    {
      name: '实时数据',
      key: WIDGET_ENUM.WIDGET_REAL_TIME,
      Comp: RealTimeDataTwo,
    },
    {
      name: '工作跟踪',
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

  var timeOut = null;
  const state = useReactive({
    loading: true,
    tabType: type,
    titleEquipment: firstEquipment, //标题父级设备状态
    firstEquipment, //保存首页面选中的单个设备
    equipmentData: firstEquipment, //一直都是选中的设备数据，控制着设备刷新，将首页面选中的设备赋值
    codeArr: [],
    crumbsArr, //面包屑数组
    _time: 500,
    mapObj: new window.Map(), //渲染更新render
    tabStyle: {}, //选项卡样式
    selectIndex: null, //判断列表子组件是否选中
  });

  const prefix = 'mainChilDequipment',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE];

  const getTabStyle = () => {
    //如果有子设备列表
    state.tabStyle = state.codeArr?.length
      ? { width: '60%', marginLeft: 0, marginRight: 0 } //如果tabs切换到工作跟踪
      : { width: '50%', marginLeft: '25%', marginRight: 0 };

    const isWorkFollow = state.tabType === WIDGET_ENUM.WIDGET_WORK_FOLLOW; //判断是否是工作跟踪
    // state.codeArr?.length 判断是否有子集
    state.tabPaneStyle = state.codeArr?.length
      ? { width: isWorkFollow ? '100%' : '60%', marginLeft: 0, marginRight: 0 }
      : {
          width: isWorkFollow ? '74.5%' : '50%',
          marginLeft: '25%',
          marginRight: 0,
        };
  };

  const request = async obj => {
    state.loading = true;
    state.selectIndex = null;
    state.codeArr = []; //清空之前子设备列表
    mapObj.clear(); //清空之前子设备列表
    const { assetNum, assetType } = obj;
    const response = await getChildAsset(URL_REQUEST_ENUM.PV_CONTROL, {
      assetNum,
      systemType: assetType,
      viewId: 1,
    });

    if (response?.statusCode === HttpCode.SUCCESS) {
      response.data &&
        _.forEach(response.data[0]?.dataList || [], ({ assetInfo = {}, listInfo = [] }) => {
          mapObj.set(assetInfo.assetNum, { assetInfo, listInfo });
          state.codeArr.push(assetInfo.assetNum);
        });
      //如果有子设备列表
      getTabStyle();
    }
    state.loading = false;
  };

  const setMqtt = mqttData => {
    const { equipmentData } = state;
    _.forEach(mqttData, ({ dataList = [], deptNum = '' }) => {
      if (deptNum === equipmentData.deptNum) {
        //判断是当前场站
        _.forEach(dataList, ({ code = '', value = '', assetNum = '', description = '' }) => {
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
                state.crumbsArr = _.map(state.crumbsArr, item => {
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
    request(state.equipmentData);
    monitorMqtt();
    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
      mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE.key}Reconnect`);
    };
  }, []);

  useUpdateEffect(() => {
    //监听面包屑点击
    const { id, data } = crumbsItem;
    const { equipmentData } = state;
    let _crumbsArr = state?.crumbsArr.splice(
      _.findIndex(state?.crumbsArr, item => item.id === id) + 1,
      state?.crumbsArr.length,
    ); //删除面包屑渲染的数组

    state.crumbsArr = _crumbsArr;
    if (id !== equipmentData.assetNum) {
      //点击当前的面包屑不调用接口
      state.titleEquipment = { ...data }; //标题回填
      state.equipmentData = { ...data }; //当前设备数据
      mapObj.clear();
      request({ ...data });
    }
  }, [crumbsItem]);

  useUpdateEffect(() => {
    //监听标题点击
    const firstEquipmentObj = titleData.firstEquipment || {};
    const { assetNum = '' } = firstEquipmentObj;
    if (assetNum !== state.equipmentData.assetNum) {
      //如果点击的标题是当前的设备不调用接口
      let _crumbsArr = state.crumbsArr.splice(0, state?.crumbsArr.length); //全部删除面包屑渲染的数组
      state.crumbsArr = _crumbsArr;
      state.equipmentData = { ...firstEquipmentObj }; //当前选中设备是首页父级设备
      state.titleEquipment = { ...firstEquipmentObj }; //左上角设备是首页父级设备
      mapObj.clear();
      request({ ...firstEquipmentObj });
    }
  }, [titleData]);

  const equipmentDoubleClick = async data => {
    //双击左侧列表子集请求
    state.selectIndex = null; //进入新的子设备列表，清空选中样式
    const { assetName = '', assetNum = '' } = data;
    state.titleEquipment = data;
    state.equipmentData = data;
    let _crumbsArr = [...(state?.crumbsArr || [])];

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
    request(data);
    getTabStyle();
  };

  var count = 0;
  const equipmentClick = data => {
    //左侧列表设备点击触发
    count++;
    timeOut = setTimeout(() => {
      const { equipmentData } = state;
      const { assetName = '', assetNum = '' } = data;
      let _crumbsArr = [...(state?.crumbsArr || [])];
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
          if (_crumbsArr.length === 0) {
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

  const tabsChange = tabsType => {
    state.tabType = tabsType;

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
      </div>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spin_wrap} />
      ) : (
        <Fragment>
          <div className={styles.second_level_botm}>
            {state.codeArr?.length ? (
              <div className={styles.leftList_wrap}>
                <h1>
                  <p>{state.equipmentData?.assetName || ''}</p>
                </h1>
                <div className={styles.leftList_wrap_botm}>
                  {state.codeArr.map((item, index) => {
                    const { assetInfo, listInfo } = mapObj.get(item);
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
              </div>
            ) : null}

            <div className={styles.rightTab_wrap}>
              <Tabs
                type="card"
                onChange={tabsChange}
                activeKey={state.tabType}
                tabBarStyle={state.tabStyle}
              >
                {DATA_LIST.map(val => {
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
