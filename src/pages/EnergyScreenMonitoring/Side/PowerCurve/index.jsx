import React, { useRef, useEffect, useState, memo } from 'react';
import { useReactive, useMap, useUpdateEffect } from 'ahooks';
import { getOption } from '@/pages/EnergyScreenMonitoring/components/EquipmentSecondLevel/helper';
import NowTime from '@/components/NowTime';
import _ from 'lodash';
import PropTypes from 'prop-types';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { connect } from 'dva';
import styles from './style.less';
import * as echarts from 'echarts';
import { useStaticState } from '#/utils/trHooks';
let myChart = null;
import {
  numAdd,
  onFourReserved,
} from '@/pages/EnergyScreenMonitoring/components/SidebarSecondLevel/PowerCurveTwo/helper';

/**
 *
 * @param data //初始化功率曲线数据
 * @param deptNum //选中的场
 * @param checkDeptList //选中的场数组
 *
 */
function PowerCurve({ data, deptNum, checkDeptList, dispatch }) {
  const chartRef = useRef('');
  const state = useReactive({
    selectResult: [],
    list: [], //echarts option数组
    orginData: [],
    codeArr: [],
  });

  const [titleMapObj, setTitleMapObj] = useState(new window.Map()); //曲线标题总和
  const [mapObj] = useMap(); //存储标题结构
  const staticData = useStaticState({
    prefix: 'sidePowerLoad',
    mqttList: [],
    loadCureObj: {},
    loadCureTime: null,
    loadTitleSuccess: false,
    loadTitleTime: null,
    loadTitleMqttData: {},
  });

  const setEcharts = () => {
    const { list = [] } = state;
    const { selectResult } = state;
    let resultData = list.filter((val) => !selectResult.includes(val.name));
    let option = myChart
      ? getOption([...resultData], [...titleMapObj.values()], true, 30, 10, 35)
      : {};
    myChart && myChart.setOption(option, true);
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  const setMqtt = (res, key, topic) => {
    if (topic === 'loadCurve') {
      if (staticData.loadCureTime) {
        clearTimeout(staticData.loadCureTime);
        staticData.loadCureTime = null;
      }
      res?.forEach((m) => {
        if (!m?.deptNum) return;
        if (staticData.loadCureObj[m?.deptNum]) {
          staticData.loadCureObj[m?.deptNum].list.push({
            code: m?.label || '',
            value: m?.value || '',
          });
        } else {
          staticData.loadCureObj[m?.deptNum] = {
            deptNum: m?.deptNum || '',
            time: m?.title || '',
            list: [{ code: m?.label || '', value: m?.value || '' }],
          };
        }
      });
      staticData.loadCureTime = setTimeout(() => {
        const mqttLoadCureData = Object.values(staticData.loadCureObj);
        //mqtt推来的曲线
        const time = mqttLoadCureData[0]?.time || '';

        if (deptNum === 'all') {
          //如果当前是所有场站
          const sumObj = {};
          _.forEach(mqttLoadCureData, ({ list = [] }) => {
            _.forEach(list, (item) => {
              const _code = item.code;
              if (sumObj[_code]) {
                sumObj[_code] += item.value * 1; //求每个场的和
              } else {
                sumObj[_code] = item.value * 1;
              }
            });
          });

          let list = _.cloneDeep(state.list);
          list?.forEach((l) => {
            Object.keys(sumObj || {})?.forEach((s) => {
              if (l?.label === s) {
                l?.list.push({
                  time,
                  value: Number.isInteger(sumObj[s]) ? sumObj[s] : Number(sumObj[s]).toFixed(2),
                });
              }
            });
          });

          state.list = list;
        } else {
          //单个场站
          _.forEach(mqttLoadCureData, (mqttSlide) => {
            if (checkDeptList.includes(mqttSlide?.deptNum)) {
              //先判断是否在当前场站
              _.forEach(mqttSlide?.list || [], (item, index) => {
                state.list[index].list.push({ time: mqttSlide?.time || '', value: item.value });
              });
            }
          });
        }
        setEcharts();
        staticData.loadCureObj = {};
        clearTimeout(staticData.loadCureTime);
        staticData.loadCureTime = null;
      }, 10000);
    } else {
      //mqtt推来的标题
      res?.forEach((m) => {
        if (!m?.deptNum) return;
        staticData.loadTitleMqttData[`${m?.deptNum}${m?.label}`] = { ...m, code: m?.label || '' };
      });
      if (staticData.loadTitleSuccess) {
        return;
      }
      staticData.loadTitleSuccess = true;
      staticData.loadTitleTime = setTimeout(() => {
        if (deptNum === 'all') {
          //如果当前是所有场站
          _.forEach(Object.values(staticData.loadTitleMqttData), (mqttSlide) => {
            const { code = '', deptNum = '', value = '' } = mqttSlide;
            let _old = mapObj.get(deptNum);
            if (_old?.[code]) {
              const _new = titleMapObj.get(code).val - (_old[code]?.val || 0) * 1 + value * 1;
              _old[code].value = value;
              _old[code].val = value;
              mapObj.set(deptNum, _old); //初始化每个场重新赋值
              titleMapObj.set(code, { ...titleMapObj.get(code), val: onFourReserved(_new) });
            }
          });
          setTitleMapObj(new window.Map([...titleMapObj]));
        } else {
          //单个场站
          _.forEach(Object.values(staticData.loadTitleMqttData), (mqttSlide) => {
            const { code = '', deptNum = '', value = '' } = mqttSlide;
            if (checkDeptList.includes(deptNum)) {
              //先判断是否在当前场站
              titleMapObj.set(code, { ...titleMapObj.get(code), val: onFourReserved(value) });
              setTitleMapObj(new window.Map([...titleMapObj]));
            }
          });
        }
        staticData.loadTitleSuccess = false;
        clearTimeout(staticData.loadTitleTime);
        staticData.loadTitleTime = null;
        staticData.loadTitleMqttData = {};
      }, 500);
    }
  };

  const monitorMqtt = () => {
    const mqttStaticObj = {
      side: 'web',
      mqttType: 'common',
    };
    checkDeptList?.forEach((c) => {
      staticData.mqttList.push(
        {
          ...mqttStaticObj,
          value: '/loadCurve',
          deptNum: c,
          key: `${c}SideLoadCurve`,
        },
        {
          ...mqttStaticObj,
          value: '/assetMessage',
          deptNum: c,
          key: `${c}SideLoadTitle`,
        },
      );
    });
    clientMqtt({ list: staticData.mqttList, callBack: setMqtt, prefix: staticData.prefix });
  };

  useEffect(() => {
    _.forEach(data, (item) => {
      mapObj.set(item.deptNum, {});
      let obj = {};
      //初始化存储每个场站
      item.nodeList?.forEach((n) => {
        obj[n?.key] = n || '';
        mapObj.set(item.deptNum, obj);
      });
    });

    //循环所有场站, 求标题总和
    let _newTitleTotal = {};
    data?.forEach((d) => {
      d?.nodeList?.forEach((ds) => {
        if (_newTitleTotal[ds?.label]) {
          _newTitleTotal[ds?.label].val = String(
            numAdd(ds?.val || '0', _newTitleTotal[ds?.label]?.val || '0'),
            // Number(ds?.val || '0') + Number(_newTitleTotal[ds?.label]?.val || '0'),
          );
        } else {
          _newTitleTotal[ds?.label] = { ...ds };
        }
      });
    });

    _.forEach(
      Object.values(_newTitleTotal)?.sort((a, b) => b?.sort - a?.sort),
      (item, index) => {
        state.codeArr.push(item.key);
        titleMapObj.set(item.key, { ...item });
        if (!!index) {
          state.selectResult.push(item?.name || '');
        }
      },
    );
    setTitleMapObj(new window.Map([...titleMapObj]));

    //循环所有场站，求曲线总和
    let _newLineTotal = {};
    data?.forEach((d) => {
      d?.dataList?.forEach((ds) => {
        if (_newLineTotal[ds?.label]) {
          let newDataArr = _.cloneDeep(ds?.list || []),
            oldDataArr = _.cloneDeep(_newLineTotal[ds?.label]?.list || []);
          newDataArr?.forEach((nd) => {
            let newNd = { ...nd };
            const oldNd = oldDataArr?.filter((od) => od?.title === newNd?.title);
            if (oldNd?.length) {
              // newNd.value = String(Number(newNd?.value || '0') + Number(oldNd[0]?.value || '0'));
              newNd.value = numAdd(newNd?.value || '0', oldNd[0]?.value || '0');
              oldDataArr = _.cloneDeep(oldDataArr?.filter((od) => od?.title !== newNd?.title));
            }
            oldDataArr.push({ ...newNd });
          });
          _newLineTotal[ds?.label].list = _.cloneDeep(
            oldDataArr?.sort((a, b) => a.title - b?.title),
          );
        } else {
          _newLineTotal[ds?.label] = _.cloneDeep(ds);
        }
      });
    });
    state.list = Object.values(_newLineTotal);
    myChart = echarts.init(chartRef.current);
    setEcharts();
    window.addEventListener('resize', _onResize, false);
    monitorMqtt();
    return () => {
      window.removeEventListener('resize', _onResize, false);
      clearMqtt({ list: staticData.mqttList, prefix: staticData.prefix });
      mqttCentre.unsubscribeReconnect(
        `${staticData.prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE.key}Reconnect`,
      );
      mqttCentre.unsubscribeReconnect(
        `${staticData.prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE.key}Reconnect`,
      );
    };
  }, []);

  useUpdateEffect(() => {
    dispatch({
      type: 'PhotovoltaicTVMqtt/onChangeData',
      payload: {
        lineList: state.list,
      },
    });
  }, [state.list]);

  const legendClick = (val) => {
    let arr = [];
    state.list?.forEach((l) => {
      if (val?.name !== l?.name) {
        arr.push(l?.name || '');
      }
    });
    state.selectResult = arr;
    setEcharts();
  };

  return (
    <div className={styles.PowerCurve}>
      <div className={styles.chart_wrap} ref={chartRef} />
      <div className={styles.right_title}>
        <div>
          <NowTime />
        </div>
        {state.codeArr.map((item, index) => {
          const titleData = titleMapObj.get(item);
          const { name = '', val = '', color = '' } = titleData;
          return (
            <div key={index}>
              <div
                className={state.selectResult.includes(name) ? styles.greyColor : null}
                onClick={() => legendClick(titleData)}
              >
                <div className={styles.num_wrap}>{val}</div>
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
  );
}

PowerCurve.propTypes = {
  data: PropTypes.array,
  checkDeptList: PropTypes.array,
  deptNum: PropTypes.string,
};

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [],
  deptNum: PhotovoltaicTV?.deptNum || '',
}))(memo(PowerCurve, () => true));
