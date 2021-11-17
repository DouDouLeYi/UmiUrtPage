import React, { useEffect, useRef, useState } from 'react';
import { useReactive, useMap } from 'ahooks';
import { Spin } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getRealTimeData } from '@/services/monitoring';
import { HttpCode } from '#/utils/contacts';
import { WIDGET_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import JKEmpty from '@/components/JKEmpty';
import { ImageRes } from '@/assets/img/control/index';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import JKRowList from '@/components/JKRowList';
import PropTypes from 'prop-types';
import NowTime from '@/components/NowTime';
import { getOption, clientMqtt, clearMqtt } from '@/pages/helper';
import _ from 'lodash';
import styles from './style.less';
import * as echarts from 'echarts';

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});
let myChart = null;

/**
 *
 * @param equipmentData //子设备列表单个设备数据
 *
 */
function RealTimeDataTwo({ equipmentData, tabType }) {
  const [titleMapObj] = useState(new window.Map()); //曲线
  const chartRef = useRef('');
  const [mapObj] = useMap(); //存储数据结构
  const state = useReactive({
    dataList: [],
    loading: true,
    errorMsg: '',
    codeArr: [],
    titleCodeArr: [],
    selectResult: [],
    mapObj: new window.Map(), //渲染数据结构
    selectEquipment: equipmentData, //选中的设备数据
    realdataLine: [], //曲线数据
  });

  const prefix = 'secondRealTime',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE];

  const setMqtt = mqttData => {
    const {
      selectEquipment,
      selectEquipment: { assetNum = '' },
    } = state;
    const { deptNum: _deptNum } = selectEquipment;
    _.forEach(mqttData, ({ deptNum = '', dataList = [] }) => {
      if (deptNum === _deptNum) {
        //判断是否在选中的场站
        _.forEach(dataList, val => {
          const { code = '', value = '', description = '' } = val;
          if (val.assetNum === assetNum) {
            //判断选中的设备
            const oldObject = mapObj.get(code);
            if (code === CODE_ENUM.ENUM_STATUS) {
              //推状态的时候，描述也会改变
              mapObj.set(code, { ...oldObject, val: value, desc: description });
            } else {
              if (Object.keys(mapObj.get(code) || {})?.length) {
                mapObj.set(code, { ...oldObject, val: value });
              } else {
                mapObj.set(code, { ...oldObject, val: value });
              }
            }
            state.mapObj = new window.Map([...mapObj]);
          }
        });
      }
    });
  };

  const monitorMqtt = () => {
    //监听mqtt
    clientMqtt(MQTT_LIST, setMqtt, prefix);
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  useEffect(() => {
    monitorMqtt();
    window.addEventListener('resize', _onResize, false);
    return () => {
      clearMqtt(MQTT_LIST, prefix);
      mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE.key}Reconnect`);
    };
  }, []);

  const setEcharts = () => {
    const { list = [] } = state;
    const { selectResult } = state;
    let resultData = list.filter(val => !selectResult.includes(val.name));
    let option = myChart ? getOption([...resultData], true, 30, 10, 45) : {};
    myChart && myChart.setOption(option, true);
  };

  const request = async () => {
    state.loading = true;
    state.codeArr = [];
    const { assetNum, assetType } = state.selectEquipment;
    const response = await getRealTimeData(URL_REQUEST_ENUM.ENERGYSTORAGE, {
      assetNum,
      dataPositionEnum: 'SECONDARY_PAGE',
      systemType: assetType,
    });
    if (response && response.statusCode === HttpCode.SUCCESS) {
      const {
        realdata = [],
        realdataLine = {},
        realdataLine: { dataList = [], nodeList = [] },
      } = response;
      if (Object.keys(realdataLine)?.length) {
        _.forEach(realdata, item => {
          mapObj.set(item.code, { ...item });
          state.codeArr.push(item.code);
        });
        _.forEach(nodeList, item => {
          state.titleCodeArr.push(item.key);
          titleMapObj.set(item.key, { ...item });
        });
        state.list = dataList;
      }
    } else {
      state.errorMsg = response?.message || '';
    }
    state.loading = false;
    myChart = echarts.init(chartRef.current);
    setEcharts();
  };

  useEffect(() => {
    if (tabType === WIDGET_ENUM.WIDGET_REAL_TIME) {
      state.selectEquipment = equipmentData;
      mapObj.clear();
      request();
    }
  }, [equipmentData, tabType]);

  const legendClick = val => {
    //图标点击
    let arr = [...state.selectResult];
    if (arr.includes(val.name)) {
      arr = arr.filter(bal => bal != val.name);
    } else {
      arr.push(val.name);
    }
    state.selectResult = arr;
    setEcharts();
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
          <div className={styles.real_curve}>
            <div className={styles.chart_wrap} ref={chartRef} />
            <div className={styles.right_title}>
              <div>
                <NowTime />
              </div>
              {state.titleCodeArr.map((item, index) => {
                const titleData = titleMapObj.get(item);
                const { name = '', val = '', color = '' } = titleData;
                return (
                  <div key={index}>
                    <div
                      className={state.selectResult.includes(name) ? styles.greyColor : null}
                      onClick={() => legendClick(titleData)}
                    >
                      <div className={styles.num_wrap}>{Number(val).toFixed(2)}</div>
                      <div className={styles.title_wrap}>
                        <span style={{ backgroundColor: color }} />
                        {name || ''}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
