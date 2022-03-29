import React, { useEffect, Fragment } from 'react';
import { useReactive, useMap } from 'ahooks';
import { ItemRowList, CODE_ENUM } from '@/pages/PhotovoltaicPV/components/ItemRowList';
import { Spin } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import { getRealTimeData } from '@/services/monitoring';
import { HttpCode } from '#/utils/contacts';
import { WIDGET_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import JKEmpty from '@/components/JKEmpty';
import { ImageRes } from '@/assets/img/control/index';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt, URL_REQUEST_ENUM } from '@/pages/helper';
import PropTypes from 'prop-types';
import _ from 'lodash';
import styles from './style.less';
let myChart = null;

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});

/**
 *
 * @param equipmentData //子设备列表单个设备数据
 *
 */
function RealTimeDataTwo({ equipmentData, tabType }) {
  const [mapObj] = useMap(); //存储数据结构

  const state = useReactive({
    dataList: [],
    loading: true,
    errorMsg: '',
    codeArr: [],
    mapObj: new window.Map(), //渲染数据结构
    selectEquipment: equipmentData, //选中的设备数据
  });

  const prefix = 'secondRealTime',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE];

  const request = async () => {
    state.loading = true;
    state.codeArr = [];
    const { assetNum, assetType } = state.selectEquipment;
    const response = await getRealTimeData(URL_REQUEST_ENUM.PV_CONTROL, {
      assetNum,
      dataPositionEnum: 'SECONDARY_PAGE',
      systemType: assetType,
    });
    if (response && response.statusCode === HttpCode.SUCCESS) {
      _.forEach(response?.data || [], (item) => {
        mapObj.set(item.code, { ...item });
        item?.val && state.codeArr.push(item.code);
      });
    } else {
      state.errorMsg = response?.message || '';
    }
    state.loading = false;
  };

  useEffect(() => {
    if (tabType === WIDGET_ENUM.WIDGET_REAL_TIME) {
      state.selectEquipment = equipmentData;
      mapObj.clear();
      request();
    }
  }, [equipmentData, tabType]);

  const setMqtt = (mqttData) => {
    const {
      selectEquipment,
      selectEquipment: { assetNum = '' },
    } = state;
    const { deptNum: _deptNum } = selectEquipment;
    _.forEach(mqttData, ({ deptNum = '', dataList = [] }) => {
      if (deptNum === _deptNum) {
        //判断是否在选中的场站
        _.forEach(dataList, (val) => {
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
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  useEffect(() => {
    monitorMqtt();
    window.addEventListener('resize', _onResize, false);
    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
      window.removeEventListener('resize', _onResize, false);
      mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE.key}Reconnect`);
    };
  }, []);

  return (
    <div className={styles.realTimeDataTwoWrap}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spin_wrap} />
      ) : (
        <Fragment>
          {state.codeArr?.length ? (
            <div className={styles.realTimeDataTwoWrap_list_wrap}>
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
                                <ItemRowList data={rowData} style={{ rowHeight: 100 }} />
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
        </Fragment>
      )}
    </div>
  );
}

RealTimeDataTwo.propTypes = {
  equipmentData: PropTypes.object,
  tabType: PropTypes.string,
};

export default RealTimeDataTwo;
