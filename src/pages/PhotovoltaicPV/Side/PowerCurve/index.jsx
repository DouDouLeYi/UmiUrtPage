import React, { useRef, useEffect } from 'react';
import { useSetState, useUpdateEffect } from 'ahooks';
import { getOption } from './helper';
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
function PowerCurve(props) {
  const { data, deptNum, checkDeptList, dispatch, deptInfo } = props;
  const chartRef = useRef(null);
  const [state, setState] = useSetState({
    deptLoadObj: {}, // 功率曲线
    irradianceNum: [], // 拥有辐照度的场
    activeProjectType: props?.activeProjectType,
    selectResult: [],
  });

  const prefix = 'sidePowerCurve',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE, MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE];

  const _onResize = () => {
    myChart && myChart.resize();
  };

  const setEcharts = (type = '') => {
    const { deptLoadObj, selectResult, activeProjectType } = state;
    let option = myChart
      ? getOption(deptLoadObj[type || activeProjectType], selectResult, true, 16, 10, 20)
      : {};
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
        setState({
          titleMapObj: new window.Map([...titleMapObj]),
        });
      } else {
        //单个场站
        _.forEach(mqttData, item => {
          if (checkDeptList.includes(item?.deptNum)) {
            //先判断是否在当前场站
            _.forEach(item?.dataList, ({ code, value }) => {
              titleMapObj.set(code, { ...titleMapObj.get(code), val: value });
            });

            setState({
              titleMapObj: new window.Map([...titleMapObj]),
            });
          }
        });
      }
    }
  };

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  const onInit = () => {
    const fzd = ['辐照度', 'irradiance'];
    let _deptLoadObj = {},
      _irradianceNum = [];
    _.forEach(data, item => {
      if (!_deptLoadObj[item?.projectType]) {
        _deptLoadObj[item?.projectType] = {
          projectType: item?.projectType || '',
          loadChildren: {},
          nodeChildren: {},
        };
      }

      if (item.nodeList?.length) {
        _.forEach(item.nodeList || [], _n => {
          if (_deptLoadObj[item?.projectType].nodeChildren[_n?.key]) {
            _deptLoadObj[item?.projectType].nodeChildren[_n?.key].val += Number(_n?.val || 0);
          } else {
            _deptLoadObj[item?.projectType].nodeChildren[_n?.key] = { ...(_n || {}) };
          }

          if (_n.key === ENUM_TITLE.IRRADIANCE) {
            Number(_n?.val || 0) && _irradianceNum.push(item?.deptNum || '');
          }
        });
        _.forEach(item.dataList || [], _n => {
          if (deptInfo?.projectType !== '风电' && _n?.key === 'total_fan_predict_power') return;
          let isK = _deptLoadObj[item?.projectType].loadChildren[_n?.key];
          if (isK) {
            _.forEach(isK?.list || [], _l => {
              if (isK?.listObj[_l?.time]) {
                isK.listObj[_l?.time] += Number(_l?.value || 0);
              } else {
                isK.listObj[_l?.time] = Number(_l?.value || 0);
              }
            });
          } else {
            let listObj = {};
            _.forEach(_n?.list || [], _l => {
              listObj[_l?.time] = { ...(_l || {}) };
            });
            _deptLoadObj[item?.projectType].loadChildren[_n?.key] = { ...(_n || {}), listObj };
          }
        });
      }
    });

    if (_irradianceNum?.length > 1) {
      _.forEach(Object.values(_deptLoadObj || {}), _d => {
        _.forEach(Object.values(_d?.nodeChildren || {}), _n => {
          if (fzd?.includes(_n?.key)) {
            _n.val = _n?.val / _irradianceNum?.length;
          }
        });
        _.forEach(Object.values(_d?.loadChildren || {}), _n => {
          if (fzd?.includes(_n?.name)) {
            _.forEach(Object.values(_n?.listObj || {}), _l => {
              _l.value = _l?.value / _irradianceNum?.length;
            });
          }
        });
      });
    }
    setState({
      deptLoadObj: _deptLoadObj,
      irradianceNum: _irradianceNum,
    });
  };

  useEffect(() => {
    setState({
      activeProjectType: props?.activeProjectType,
    });
    setEcharts(props?.activeProjectType);
  }, [props?.activeProjectType]);

  useEffect(() => {
    myChart = echarts.init(chartRef.current);
    setEcharts();
  }, [state.deptLoadObj]);

  useEffect(() => {
    onInit();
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
    // TODO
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
    setState({
      selectResult: arr,
    });
    setEcharts();
  };

  return (
    <div className={styles.PowerCurve}>
      <div className={styles.right_title}>
        {Object.values(state.deptLoadObj[state.activeProjectType]?.nodeChildren || {}).map(
          (item, index) => {
            const { name = '', val = '', color = '', key = '', unit = '' } = item;
            return (
              <div key={index}>
                <div
                  className={state.selectResult.includes(name) ? styles.greyColor : null}
                  onClick={() => legendClick(item)}
                >
                  <div className={styles.num_wrap}>
                    {/* 判断等于辐照度，并且带有辐照度的场站 > 0才行 */}
                    {key === ENUM_TITLE.IRRADIANCE && state.irradianceNum?.length
                      ? (Number(val) / state.irradianceNum.length).toFixed(2)
                      : Number(val).toFixed(2)}
                  </div>
                  <div className={styles.title_wrap}>
                    <span style={{ backgroundColor: color }} />
                    {name || ''}({unit})
                  </div>
                </div>
              </div>
            );
          },
        )}
      </div>
      <div className={styles.chart_wrap} ref={chartRef} />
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
}))(PowerCurve);
