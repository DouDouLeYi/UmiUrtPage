/*
 * @Description: 二级页面 - 实时数据
 * @Autor: zhangzhihao
 * @Date: 2022-08-26 10:47:03
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-09-15 15:58:25
 */
import React, { useEffect, useRef } from 'react';
import { useReactive, useMap } from 'ahooks';
import { Spin } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getRealTimeData, getStationINFO, getStationCFD } from '@/services/monitoring';
import { HttpCode } from '#/utils/contacts';
import { WIDGET_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import JKEmpty from '@/components/JKEmpty';
import { ImageRes } from '@/assets/img/control/index';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import JKRowList from '@/components/JKRowList';
import PropTypes from 'prop-types';
import NowTime from '@/components/NowTime';
import { getOption, clientMqtt, clearMqtt } from '@/pages/helper';
import _ from 'lodash';
import styles from './style.less';
import * as echarts from 'echarts';
import { getDvaApp } from 'umi';
import { DEVICE_MODEL_MODULAR_CODE } from '../helper';

const cache = new VCellMeasurerCache({
    defaultHeight: 50,
    fixedWidth: true,
  }),
  CODE_ENUM = {
    ENUM_STATUS: 'status', //状态
    ENUM_CHARGESTATUS: 'chargestatus', //状态
    ENUM_CURRENT: 'current', //电流
    ENUM_VOLTAGE: 'voltage', //电压
  };
let myChart = null;

/**
 *
 * @param equipmentData //子设备列表单个设备数据
 *
 */
function RealTimeDataTwo({ equipmentData, tabType }) {
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode ?? '';
  const chartRef = useRef('');
  const [mapObj] = useMap(); //存储数据结构
  const state = useReactive({
    dataList: [],
    loading: true,
    errorMsg: '',
    codeArr: [],
    list: [],
    titleCodeArr: [],
    selectResult: [],
    mapObj: new window.Map(), //渲染数据结构
    selectEquipment: equipmentData, //选中的设备数据
    realdataLine: [], //曲线数据
    titleMapObj: {},
  });

  const prefix = 'secondRealTime',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_ASSET_INFO, MQTT_ENUM.ENUM_MAIN_ASSETPOWERCURVE];

  const setEcharts = (nodeList = []) => {
    const { list = [] } = state;
    const { selectResult } = state;
    let resultData = list.filter((val) => !selectResult.includes(val.name));
    let option = myChart ? getOption([...resultData], nodeList || [], true, 30, 10, 45) : {};
    myChart && myChart?.setOption(option, true);
  };

  const setMqtt = (mqttData, key) => {
    const {
      selectEquipment,
      selectEquipment: { assetNum = '' },
    } = state;
    const _deptNum = selectEquipment?.deptNum;
    let _titleMapObj = { ...(state.titleMapObj || {}) };
    if (key === `${prefix}${MQTT_ENUM.ENUM_MAIN_ASSETPOWERCURVE.key}`) {
      //mqtt推来的曲线
      _.forEach(mqttData, (mqttVal = {}) => {
        if (_deptNum === mqttVal?.deptNum) {
          //先判断是否在当前场站
          _.forEach(mqttVal?.list || [], (item, index) => {
            if (mqttVal?.assetNum === assetNum) {
              state.list[index].list.push({ time: mqttVal?.time || '', value: item.value });
            }
          });
        }
      });
      // setEcharts([...(Object.values(titleMapObj) || [])]);
      setEcharts([...(state.list ?? [])]);
    } else {
      _.forEach(mqttData, ({ deptNum = '', dataList = [] }) => {
        if (deptNum === _deptNum) {
          //判断是否在选中的场站
          _.forEach(dataList, (val) => {
            const { code = '', value = '', description = '' } = val;
            if (val.assetNum === assetNum) {
              //判断选中的设备
              const oldObject = mapObj.get(code);
              if (code === CODE_ENUM.ENUM_STATUS || code === CODE_ENUM.ENUM_CHARGESTATUS) {
                //推状态的时候，描述也会改变
                mapObj.set(code, { ...oldObject, val: value, desc: description });
              } else {
                let titleData = _titleMapObj[code] || {};
                if (Object.keys(mapObj.get(code) || {})?.length) {
                  mapObj.set(code, { ...oldObject, val: value });
                } else {
                  mapObj.set(code, { ...oldObject, val: value });
                }
                if (Object.keys(titleData || {})?.length) {
                  titleData.val = value || '';
                  _titleMapObj[code] = { ...(titleData || {}) };
                }
              }
              state.mapObj = new window.Map([...mapObj]);
            }
          });
        }
      });
      state.titleMapObj = { ...(_titleMapObj || {}) };
    }
  };

  const monitorMqtt = () => {
    //监听mqtt
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  const request = async () => {
    let _titleMapObj = { ...(state.titleMapObj || {}) };
    let dataList = [];
    state.loading = true;
    state.codeArr = [];
    const { assetNum, assetType, homeAssetNum = '', thirdclass } = state.selectEquipment;
    const [res, res1] = await Promise.all([
      getStationINFO({
        modularCode: assetType
          ? DEVICE_MODEL_MODULAR_CODE?.[thirdclass]?.realData ?? ''
          : 'secondPageAssetRealTimeData', // 二级页设备实时数据信息
        assetNumList: [assetNum],
        deptNumList: [],
        menuCode,
      }),
      getStationCFD({
        modularCode: assetType
          ? DEVICE_MODEL_MODULAR_CODE?.[thirdclass]?.lineChart ?? ''
          : 'assetLoadCurve',
        deptNumList: [],
        assetNumList: ['E1321'].includes(thirdclass) ? [homeAssetNum] : [assetNum], // PCS 使用主页面的
        menuCode,
      }),
    ]);
    if (res?.statusCode === HttpCode.SUCCESS) {
      const { deptDataList = [] } = res?.dataList?.[0] ?? { deptDataList: [] };
      const {
        deptData: { curvelist = [], nowNodeList = [] },
      } = res1?.dataList?.[0] ?? { deptData: { curvelist: [], nowNodeList: [] } };
      state.titleCodeArr = [];
      state.list = [];
      _titleMapObj = {};
      _.forEach(deptDataList, (item) => {
        mapObj.set(item.label, {
          ...item,
          val: item.value,
          unit: item.unitName,
          code: item.label,
          desc: item.description,
          objectType: item.dataType,
        });
        state.codeArr.push(item.label);
      });
      _.forEach(nowNodeList ?? [], (item, index) => {
        state.titleCodeArr.push(item.label);
        _titleMapObj[item.label] = {
          key: item.label,
          val: item.value,
          color: item.curveStyle.color,
          sort: index,
          unit: item.unitName,
          name: item.name,
          dataType: item.label,
        };
      });
      dataList =
        curvelist?.map((v, i) => {
          return {
            color: v.curveStyle.color,
            name: v.name,
            unit: nowNodeList[i].unitName,
            yAxisIndex: nowNodeList[i].curveStyle.yAxisIndex,
            list:
              v?.curveNodeDataList?.map((c) => {
                return {
                  time: c.title,
                  value: c.value,
                };
              }) ?? [],
          };
        }) ?? [];
      state.list = [...dataList];
      state.titleMapObj = { ...(_titleMapObj || {}) };
    } else {
      state.errorMsg = res?.message ?? res1?.message ?? '';
    }
    // const response = await getRealTimeData(URL_REQUEST_ENUM.ENERGYSTORAGE, {
    //   assetNum,
    //   dataPositionEnum: 'SECONDARY_PAGE',
    //   systemType: assetType,
    // });
    // if (response && response.statusCode === HttpCode.SUCCESS) {
    //   const { realdata = [], realdataLine } = response;
    //   state.titleCodeArr = [];
    //   state.list = [];
    //   _titleMapObj = {};
    //   _.forEach(realdata, (item) => {
    //     mapObj.set(item.code, { ...item });
    //     state.codeArr.push(item.code);
    //   });
    //   _.forEach(realdataLine?.nodeList || [], (item) => {
    //     state.titleCodeArr.push(item.key);
    //     _titleMapObj[item.key] = { ...(item || {}) };
    //   });
    //   state.list = realdataLine?.dataList || [];
    //   state.titleMapObj = { ...(_titleMapObj || {}) };
    // } else {
    //   state.errorMsg = response?.message || '';
    // }
    state.loading = false;
    if (chartRef?.current) {
      myChart = echarts?.init(chartRef?.current);
    }
    setEcharts(dataList ?? []);
  };

  useEffect(() => {
    monitorMqtt();
    window.addEventListener('resize', _onResize, false);
    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
      window.removeEventListener('resize', _onResize, false);
      mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_ASSET_INFO.key}Reconnect`);
    };
  }, []);

  useEffect(() => {
    if (tabType === WIDGET_ENUM.WIDGET_REAL_TIME) {
      state.selectEquipment = equipmentData;
      mapObj.clear();
      request();
    }
  }, [equipmentData, tabType]);

  const legendClick = (val) => {
    //图标点击
    let arr = [...state.selectResult];
    if (arr.includes(val.name)) {
      arr = arr.filter((bal) => bal != val.name);
    } else {
      arr.push(val.name);
    }
    state.selectResult = arr;
    setEcharts([...(Object.values(state.titleMapObj) || [])]);
  };

  return (
    <div className={styles.realTimeDataTwoWrap}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spin_wrap} />
      ) : (
        <div className={styles.container}>
          {state.codeArr?.length ? (
            <div className={styles.list_wrap}>
              <AutoSizer>
                {({ height, width }) => (
                  <VList
                    className={styles.listBox}
                    height={height}
                    width={width}
                    rowHeight={50}
                    rowCount={state.codeArr?.length}
                    overscanRowCount={1}
                    deferredMeasurementCache={cache}
                    rowRenderer={({ index, key, parent, style }) => {
                      const rowData = mapObj.get(state.codeArr[index]);
                      return (
                        <VCellMeasurer
                          cache={cache}
                          columnIndex={0}
                          key={key}
                          parent={parent}
                          rowIndex={index}
                        >
                          {({ measure, registerChild }) => {
                            return (
                              <div onLoad={measure} ref={registerChild} style={style}>
                                <JKRowList
                                  data={rowData}
                                  style={{ rowHeight: 100, showBorder: true }}
                                  showBorder={true}
                                />
                              </div>
                            );
                          }}
                        </VCellMeasurer>
                      );
                    }}
                  />
                )}
              </AutoSizer>
            </div>
          ) : (
            <JKEmpty
              isBorder={false}
              height={150}
              icon={ImageRes[state.errorMsg.length > 0 ? 'system_error' : 'work_empty']}
              description={state.errorMsg.length > 0 ? state.errorMsg : '暂无数据'}
            />
          )}
          {!state.realdataLine?.length && !state.titleCodeArr?.length ? null : (
            <div className={styles.real_curve}>
              <div className={styles.chart_wrap} ref={chartRef} />
              <div className={styles.right_title}>
                {state.titleCodeArr?.length ? (
                  <div>
                    <NowTime />
                  </div>
                ) : null}
                {state.titleCodeArr.map((item, index) => {
                  const titleData = state.titleMapObj[item] || {};
                  return (
                    <div key={index}>
                      <div
                        className={
                          state.selectResult.includes(titleData?.name || '')
                            ? styles.greyColor
                            : null
                        }
                        onClick={() => legendClick(titleData)}
                      >
                        <div className={styles.num_wrap}>
                          {Number(titleData?.val || '').toFixed(2)}
                        </div>
                        <div className={styles.title_wrap}>
                          <span style={{ backgroundColor: titleData?.color || '' }} />
                          {titleData?.name || ''}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

RealTimeDataTwo.propTypes = {
  equipmentData: PropTypes.object,
  tabType: PropTypes.string,
};

export default RealTimeDataTwo;
