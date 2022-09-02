import React, { useRef, useEffect, useState, memo } from 'react';
import { useReactive, useMap, useUpdateEffect } from 'ahooks';
import { getOption } from '@/pages/helper';
import NowTime from '@/components/NowTime';
import _ from 'lodash';
import PropTypes from 'prop-types';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { connect } from 'dva';
import styles from './style.less';
import * as echarts from 'echarts';
let myChart = null;

const ENUM_TITLE = {
  total_active_power: 'total_active_power', //功率曲线
  daily_input_power: 'daily_input_power', //电量曲线
  daily_output_power: 'daily_output_power', //电量曲线
};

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
  const prefix = 'sidePowerCurve',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE, MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE];

  const setEcharts = () => {
    const { list = [] } = state;
    const { selectResult } = state;
    let resultData = list.filter((val) => !selectResult.includes(val.name));
    let option = myChart
      ? getOption([...resultData], data[0]?.nodeList || [], true, 30, 10, 35)
      : {};
    myChart && myChart.setOption(option, true);
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  const setMqtt = (mqttData, key) => {
    if (key === `${prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE.key}`) {
      //mqtt推来的曲线
      const time = mqttData[0]?.time || '';
      if (deptNum === 'all') {
        //如果当前是所有场站
        const sumObj = {};
        _.forEach(mqttData, ({ list = [] }) => {
          _.forEach(list, (item) => {
            const _code = item.code;
            if (sumObj[_code]) {
              sumObj[_code] += item.value * 1; //求每个场的和
            } else {
              sumObj[_code] = item.value * 1;
            }
          });
        });
        const { list } = state;

        const _num1 = sumObj[ENUM_TITLE.total_active_power];
        const _num2 = sumObj[ENUM_TITLE.daily_input_power];
        const _num3 = sumObj[ENUM_TITLE.daily_output_power];
        list[0].list.push({
          time,
          value: Number.isInteger(_num1) ? _num1 : Number(_num1).toFixed(2),
        });
        list[1].list.push({
          time,
          value: Number.isInteger(_num2) ? _num2 : Number(_num2).toFixed(2),
        });
        list[2].list.push({
          time,
          value: Number.isInteger(_num3) ? _num3 : Number(_num3).toFixed(2),
        });
        state.list = list;
      } else {
        //单个场站
        _.forEach(mqttData, (mqttSlide) => {
          if (checkDeptList.includes(mqttSlide?.deptNum)) {
            //先判断是否在当前场站
            _.forEach(mqttSlide?.list || [], (item, index) => {
              state.list[index].list.push({ time: mqttSlide?.time || '', value: item.value });
            });
          }
        });
      }
      setEcharts();
    } else {
      //mqtt推来的标题
      if (deptNum === 'all') {
        //如果当前是所有场站
        _.forEach(mqttData, (mqttSlide) => {
          const _old = mapObj.get(mqttSlide?.deptNum);
          if (_old) {
            _.forEach(mqttSlide?.dataList || [], ({ code, value }) => {
              mapObj.set(mqttSlide?.deptNum, {
                ...mapObj.get(mqttSlide?.deptNum),
                [code]: { ...mapObj.get(mqttSlide?.deptNum)[code], val: value },
              }); //初始化每个场重新赋值
              const _new = titleMapObj.get(code).val - (_old[code]?.val || 0) * 1 + value * 1;
              titleMapObj.set(code, { ...titleMapObj.get(code), val: _new });
            });
          }
        });
        setTitleMapObj(new window.Map([...titleMapObj]));
      } else {
        //单个场站
        _.forEach(mqttData, (mqttSlide) => {
          if (checkDeptList.includes(mqttSlide?.deptNum)) {
            //先判断是否在当前场站
            _.forEach(mqttSlide?.dataList || [], ({ code, value }) => {
              titleMapObj.set(code, { ...titleMapObj.get(code), val: value });
            });
            setTitleMapObj(new window.Map([...titleMapObj]));
          }
        });
      }
    }
  };

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  useEffect(() => {
    _.forEach(data, (item) => {
      //初始化存储每个场站
      item.nodeList?.length &&
        mapObj.set(item.deptNum, {
          [item.nodeList[0]?.key || '']: item.nodeList[0] || '',
          [item.nodeList[1].key || '']: item.nodeList[1] || '',
          [item.nodeList[2].key || '']: item.nodeList[2] || '',
        });
    });

    //循环所有场站, 求标题总和
    const _titleTotal = _.reduce(
      data,
      (arr, { nodeList }, index) => {
        if (index) {
          //如果选中的是一个场站的话不执行
          nodeList?.length &&
            _.forEach(nodeList, (item, _index) => {
              arr[_index].val = String(arr[_index]?.val * 1 + item?.val * 1);
            });
        }
        return arr;
      },
      _.cloneDeep(data[0]?.nodeList || []),
    );

    _.forEach(_titleTotal, (item) => {
      state.codeArr.push(item.key);
      titleMapObj.set(item.key, { ...item });
    });
    setTitleMapObj(new window.Map([...titleMapObj]));

    //循环所有场站，求曲线总和
    const _lineTotal = _.reduce(
      data,
      (arr, item, index) => {
        if (index) {
          _.forEach(item.dataList, (_item, _index) => {
            _.forEach(_item.list, (val, i) => {
              if (i < arr[_index].list.length) {
                const _sum = arr[_index].list[i]?.value * 1 + val?.value * 1;
                arr[_index].list[i].value = Number.isInteger(_sum) ? _sum : _sum.toFixed(2);
              }
            });
          });
        }
        return arr;
      },
      _.cloneDeep(data[0]?.dataList || []),
    );

    state.list = _lineTotal;
    myChart = echarts.init(chartRef.current);
    setEcharts();
    window.addEventListener('resize', _onResize, false);
    monitorMqtt();
    return () => {
      window.removeEventListener('resize', _onResize, false);
      clearMqtt({ list: MQTT_LIST, prefix });
      mqttCentre.unsubscribeReconnect(
        `${prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE.key}Reconnect`,
      );
      mqttCentre.unsubscribeReconnect(
        `${prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE.key}Reconnect`,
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
    let arr = [...state.selectResult];
    if (arr.includes(val.name)) {
      arr = arr.filter((bal) => bal != val.name);
    } else {
      arr.push(val.name);
    }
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
