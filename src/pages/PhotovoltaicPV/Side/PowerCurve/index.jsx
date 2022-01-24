import React, { useRef, useEffect } from 'react';
import { useReactive } from 'ahooks';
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
  const { data, deptInfo } = props;
  const chartRef = useRef(null);
  const state = useReactive({
    deptLoadObj: {}, // 功率曲线
    irradianceNum: [], // 拥有辐照度的场
    activeProjectType: props?.activeProjectType,
    selectResult: [],
    allTitleDataObj: {},
  });

  const prefix = 'sidePowerCurve',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE, MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE];

  const _onResize = () => {
    myChart && myChart.resize();
  };

  const setEcharts = (type = '') => {
    const { deptLoadObj, selectResult, activeProjectType } = state;
    if (!deptLoadObj[type || activeProjectType]) return;
    let option = myChart
      ? getOption(deptLoadObj[type || activeProjectType], selectResult, true, 16, 10, 20)
      : {};
    myChart && myChart.setOption(option, true);
  };

  const setMqtt = (mqttData, key) => {
    if (key === `${prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE.key}`) {
      //mqtt推来的曲线
      const time = mqttData[0]?.time || '';
      _.forEach(mqttData, ({ list = [], deptNum = '' }) => {
        const oldSlide = data?.filter(_d => _d?.deptNum === deptNum)[0];
        if (!oldSlide) return;

        _.forEach(list, item => {
          const _code = item.code,
            loadCode = state.deptLoadObj[oldSlide.projectType].loadChildren[_code];
          if (loadCode && !loadCode?.listObj[time]) {
            state.deptLoadObj[oldSlide.projectType].loadChildren[_code].listObj[time] = {
              time,
              value: Number(item?.value || 0),
            };
          }
        });
      });
      setEcharts();
    } else {
      //mqtt推来的标题
      _.forEach(mqttData, item => {
        const _old = state.allTitleDataObj[item?.deptNum];
        if (_old) {
          let projectL = Object.values(state.allTitleDataObj || {})?.filter(
            _a => _a?.projectType === _old?.projectType,
          );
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
            if (state.deptLoadObj[_old.projectType].nodeChildren[code]) {
              if (code === 'total_fan_avg_speed') {
                state.deptLoadObj[_old.projectType].nodeChildren[code].val =
                  projectL?.length === 1
                    ? Number(value)
                    : state.deptLoadObj[_old.projectType]?.nodeChildren[code]?.val +
                      Number(value / projectL?.length);
              } else if (code === 'irradiance') {
                state.deptLoadObj[_old.projectType].nodeChildren[code].val =
                  state.irradianceNum?.length === 1
                    ? Number(value)
                    : state.deptLoadObj[_old.projectType]?.nodeChildren[code]?.val +
                      Number(value / state.irradianceNum?.length);
              } else {
                state.deptLoadObj[_old.projectType].nodeChildren[code].val =
                  state.deptLoadObj[_old.projectType]?.nodeChildren[code]?.val -
                  Number(_old[code]) +
                  Number(value);
              }
            }
            state.allTitleDataObj[item?.deptNum] = {
              ...(state.allTitleDataObj[item?.deptNum] || {}),
              [code]: value,
            }; //初始化每个场重新赋值
          });
        }
      });
    }
  };

  const monitorMqtt = () => {
    if (!Object.keys(state.deptLoadObj)?.length) return;
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  const onInit = () => {
    const fzd = ['irradiance'];
    let _deptLoadObj = {},
      _irradianceNum = [],
      _allTitleDataObj = {};
    _.forEach(data, item => {
      _allTitleDataObj[item?.deptNum] = { projectType: item?.projectType || '' };
      if (!_deptLoadObj[item?.projectType]) {
        _deptLoadObj[item?.projectType] = {
          projectType: item?.projectType || '',
          loadChildren: {},
          nodeChildren: {},
          irradianceNum: {},
        };
      }

      if (item.nodeList?.length) {
        _.forEach(item.nodeList || [], _n => {
          _allTitleDataObj[item?.deptNum][_n?.key] = Number(_n?.val || 0);
          if (_deptLoadObj[item?.projectType].nodeChildren[_n?.key]) {
            _deptLoadObj[item?.projectType].nodeChildren[_n?.key].val += Number(_n?.val || 0);
          } else {
            _deptLoadObj[item?.projectType].nodeChildren[_n?.key] = {
              ...(_n || {}),
              val: Number(_n?.val || 0),
            };
          }

          if (_n.key === ENUM_TITLE.IRRADIANCE) {
            Number(_n?.val || 0) && _irradianceNum.push(item?.deptNum || '');
          }
        });
        _.forEach(item.dataList || [], _n => {
          if (deptInfo?.projectType !== '风电' && _n?.key === 'total_fan_predict_power') return;
          let isK = _deptLoadObj[item?.projectType].loadChildren[_n?.key];
          _.forEach(_n?.list || [], _t => {
            if (Number(_t?.value) && fzd?.includes(_n?.key)) {
              if (_deptLoadObj[item?.projectType].irradianceNum[_t?.time]) {
                _deptLoadObj[item?.projectType].irradianceNum[_t?.time] += 1;
              } else {
                _deptLoadObj[item?.projectType].irradianceNum[_t?.time] = 1;
              }
            }
          });
          if (isK) {
            _.forEach(_n?.list || [], _l => {
              if (isK?.listObj[_l?.time]) {
                _deptLoadObj[item?.projectType].loadChildren[_n?.key].listObj[
                  _l?.time
                ].value += Number(_l?.value || 0);
              } else {
                _deptLoadObj[item?.projectType].loadChildren[_n?.key].listObj[_l?.time] = {
                  time: _l?.time,
                  value: Number(_l?.value || 0),
                };
              }
            });
          } else {
            let listObj = {};
            _.forEach(_n?.list || [], _l => {
              listObj[_l?.time] = { ...(_l || {}), value: Number(_l?.value || 0) };
            });
            _deptLoadObj[item?.projectType].loadChildren[_n?.key] = {
              ...(_n || {}),
              listObj,
              yAxisIndex: _n?.key === 'total_fan_avg_speed' || _n?.key === 'irradiance' ? 1 : 0,
            };
          }
        });
      }
    });

    _.forEach(Object.values(_deptLoadObj || {}), _d => {
      const projectL = Object.values(_allTitleDataObj || {})?.filter(
        _a => _a?.projectType === _d?.projectType,
      );
      _.forEach(Object.values(_d?.nodeChildren || {}), _n => {
        if (fzd?.includes(_n?.key) && _irradianceNum?.length > 1) {
          _n.val = _n?.val / _irradianceNum?.length;
        }
        if (_n?.key === 'total_fan_avg_speed') {
          _n.val = _n?.val / projectL?.length || 1;
        }
      });
      _.forEach(Object.values(_d?.loadChildren || {}), _n => {
        if (fzd?.includes(_n?.key) && _irradianceNum?.length > 1) {
          _.forEach(Object.values(_n?.listObj || {}), _l => {
            _l.value = _l?.value / _d?.irradianceNum[_l?.time];
          });
        }
        if (_n?.key === 'total_fan_avg_speed') {
          _n.val = _n?.val / projectL?.length || 1;
        }
      });
    });

    state.deptLoadObj = _deptLoadObj;
    state.irradianceNum = _irradianceNum;
    state.allTitleDataObj = _allTitleDataObj;
  };

  useEffect(() => {
    state.activeProjectType = props?.activeProjectType;
    setEcharts(props?.activeProjectType);
  }, [props?.activeProjectType]);

  useEffect(() => {
    myChart = echarts.init(chartRef.current);
    setEcharts();
  }, [state.deptLoadObj]);

  useEffect(async () => {
    await onInit();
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
                    <span className={styles.title_wrap_line} style={{ backgroundColor: color }} />
                    <span className={styles.title_wrap_name}>
                      {name || ''}({unit})
                    </span>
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
