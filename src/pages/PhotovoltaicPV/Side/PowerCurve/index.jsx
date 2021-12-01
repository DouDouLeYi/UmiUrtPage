import React, { useRef, useEffect, useState, memo } from 'react';
import { useReactive, useMap, useUpdateEffect } from 'ahooks';
import { getOption } from './helper';
import NowTime from '@/components/NowTime';
import _ from 'lodash';
import PropTypes from 'prop-types';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { connect } from 'dva';
import styles from './style.less';
import * as echarts from 'echarts';
let myChart = null;

const ENUM_TITLE = {
  TOTAL_ACTIVE_POWER: 'total_active_power', //实际功率
  IRRADIANCE: 'irradiance', //辐照度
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
    irradianceNum: [], //统计多少场站有辐照度
  });

  const [titleMapObj, setTitleMapObj] = useState(new window.Map()); //功率曲线标题总和
  const [mapObj] = useMap(); //存储标题结构
  const prefix = 'sidePowerCurve',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE, MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE];

  const _onResize = () => {
    myChart && myChart.resize();
  };

  const setEcharts = () => {
    const _length = state.irradianceNum.length;
    const { list = [] } = state;
    _.forEach(list[1].list, item => {
      //总场站辐照度每个时间点总和求平均
      item.value = _length ? item.value / _length : item.value;
    });
    const { selectResult } = state;
    let resultData = list.filter(val => !selectResult.includes(val.name));
    let option = myChart ? getOption([...resultData], selectResult, true, 16, 10, 20) : {};
    myChart && myChart.setOption(option, true);
  };

  const setMqtt = (mqttData, key) => {
    if (key === `${prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE.key}`) {
      //mqtt推来的曲线
      const time = mqttData[0]?.time || '';
      if (deptNum === 'all') {
        //如果当前是所有场站
        const sumObj = {};
        _.forEach(mqttData, ({ list = [] }) => {
          _.forEach(list, item => {
            const _code = item.code;
            if (_code in sumObj) {
              sumObj[_code] += item.value * 1; //求每个场的和
            } else {
              sumObj[_code] = item.value * 1;
            }
          });
        });
        const { list } = state;

        const _num1 = sumObj[ENUM_TITLE.TOTAL_ACTIVE_POWER];
        const _num2 = sumObj[ENUM_TITLE.IRRADIANCE];
        list[0].list.push({ time, value: Number.isInteger(_num1) ? _num1 : _num1.toFixed(2) });
        const _length = state.irradianceNum?.length;
        list[1].list.push({
          time,
          value: Number.isInteger(_length ? _num2 / _length : _num2) ? _num2 : _num2.toFixed(2),
        });
        state.list = list;
      } else {
        //单个场站
        _.forEach(mqttData, item => {
          if (checkDeptList.includes(item?.deptNum)) {
            //先判断是否在当前场站
            _.forEach(item?.list, (l, index) => {
              state.list[index].list.push({ time: item?.time, value: l.value });
            });
          }
        });
      }
      setEcharts();
    } else {
      //mqtt推来的标题
      if (deptNum === 'all') {
        //如果当前是所有场站
        _.forEach(mqttData, item => {
          const _old = mapObj.get(item?.deptNum);
          if (_old) {
            _.forEach(item?.dataList, ({ code, value }) => {
              if (code === ENUM_TITLE.IRRADIANCE) {
                //先判断推过来的是辐照度
                const { irradianceNum } = state;
                if (value * 1) {
                  //如果推过来的有值
                  !irradianceNum.includes(item?.deptNum) && irradianceNum.push(item?.deptNum); //在判断辐照度数组是否包含，不包含就添加，重新计算辐照度数组长度，
                } else {
                  irradianceNum.includes(item?.deptNum) &&
                    irradianceNum.splice(
                      _.findIndex(irradianceNum, item1 => item1 === item?.deptNum),
                      1,
                    ); //包含删除
                }
                state.irradianceNum = irradianceNum;
              }
              mapObj.set(item?.deptNum, {
                ...mapObj.get(item?.deptNum),
                [code]: { ...mapObj.get(item?.deptNum)[code], val: value },
              }); //初始化每个场重新赋值
              const _new = titleMapObj.get(code).val - _old[code].val * 1 + value * 1;

              titleMapObj.set(code, { ...titleMapObj.get(code), val: _new });
              titleMapObj.set(code, { ...titleMapObj.get(code), val: _new });
            });
          }
        });
        setTitleMapObj(new window.Map([...titleMapObj]));
      } else {
        //单个场站
        _.forEach(mqttData, item => {
          if (checkDeptList.includes(item?.deptNum)) {
            //先判断是否在当前场站
            _.forEach(item?.dataList, ({ code, value }) => {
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
    _.forEach(data, item => {
      //初始化存储每个场站
      item.nodeList?.length &&
        mapObj.set(item.deptNum, {
          [item.nodeList[0]?.key || '']: item.nodeList[0] || '',
          [item.nodeList[1].key || '']: item.nodeList[1] || '',
        });
    });

    //判断第一个场站是否有辐照度
    _.forEach(data[0]?.nodeList, item => {
      if (item.key === ENUM_TITLE.IRRADIANCE) {
        item?.val * 1 && state.irradianceNum.push(data[0].deptNum);
      }
    });

    //循环所有场站, 求标题总和
    const _titleTotal = _.reduce(
      data,
      (arr, obj, index) => {
        if (index) {
          //如果选中的是一个场站的话不执行
          obj?.nodeList?.length &&
            _.forEach(obj?.nodeList, (item, _index) => {
              if (item.key === ENUM_TITLE.IRRADIANCE) {
                //统计多少场站有辐照度
                item?.val * 1 && state.irradianceNum.push(obj?.deptNum);
              }
              arr[_index].val = String(arr[_index]?.val * 1 + item?.val * 1);
            });
        }
        return arr;
      },
      _.cloneDeep(data[0]?.nodeList || []),
    );

    _.forEach(_titleTotal, item => {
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

  const legendClick = val => {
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
    <div className={styles.PowerCurve}>
      <div className={styles.chart_wrap} ref={chartRef} />
      <div className={styles.right_title}>
        <div>
          <NowTime />
        </div>
        {state.codeArr.map((item, index) => {
          const titleData = titleMapObj.get(item);
          const { name = '', val = '', color = '', key = '' } = titleData;
          return (
            <div key={index}>
              <div
                className={state.selectResult.includes(name) ? styles.greyColor : null}
                onClick={() => legendClick(titleData)}
              >
                <div className={styles.num_wrap}>
                  {/* 判断等于辐照度，并且带有辐照度的场站 > 0才行 */}
                  {key === ENUM_TITLE.IRRADIANCE && state.irradianceNum?.length
                    ? (Number(val) / state.irradianceNum.length).toFixed(2)
                    : Number(val).toFixed(2)}
                </div>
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
