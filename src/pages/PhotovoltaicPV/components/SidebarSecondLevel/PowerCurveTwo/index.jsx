import React, { useRef, useEffect, Fragment, memo } from 'react';
import { useReactive, useUpdateEffect } from 'ahooks';
import { Carousel, Spin } from 'antd';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getStationSide } from '@/services/monitoring';
import { HttpCode } from '#/utils/contacts';
import { getOption } from '@/pages/PhotovoltaicPV/Side/PowerCurve/helper';
import { getSwiperEcharts } from './helper';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { iconUrl, clientMqtt, clearMqtt } from '@/pages/helper';
import { connect } from 'dva';
import PropTypes from 'prop-types';
import { createFromIconfontCN } from '#/utils/antdIcons';
import _ from 'lodash';
import JKEmpty from '@/components/JKEmpty';
import { ImageRes } from '@/assets/img/control/index';
import styles from './style.less';
const MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });
import * as echarts from 'echarts';
let myChart = null;

const ENUM_TITLE = {
  TOTAL_ACTIVE_POWER: 'total_active_power', //实际功率
  IRRADIANCE: 'irradiance', //辐照度
};

//每一个echarts
function CurveEcharts({ changeEcharts, data, id, activeKey, name = '', isUpdate }) {
  const curveRef = useRef('');
  let myCurve = null;

  const getOptionFun = async () => {
    myCurve = echarts.init(curveRef.current);
    let option = getSwiperEcharts(data, -30, 5, -30, true, false, name);
    myCurve.setOption(option);
  };

  const _onResize = () => {
    setTimeout(() => {
      myCurve && myCurve.resize();
    }, 500);
  };

  useEffect(() => {
    getOptionFun();
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
    };
  }, []);

  useUpdateEffect(() => {
    getOptionFun();
  }, [isUpdate]);

  return (
    <div className={styles.item_wrap}>
      <div
        key={id}
        className={`${styles.curve_wrap} ${activeKey === id || !activeKey ? '' : styles.zzStyle}`}
        ref={curveRef}
        onClick={() => changeEcharts(id)}
      />
    </div>
  );
}

CurveEcharts.propTypes = {
  data: PropTypes.object,
  changeEcharts: PropTypes.func,
  name: PropTypes.string,
  isUpdate: PropTypes.number,
  id: PropTypes.string,
  activeKey: PropTypes.oneOfType([PropTypes.string]),
};

function PowerCurveTwo(props) {
  const { checkDeptList, deptNum, deptList, deptInfo } = props;
  const chartRef = useRef('');
  const carouselRef = useRef(null);

  const state = useReactive({
    activeProjectType: props?.activeProjectType,
    deptLoadObj: {}, // 功率曲线
    irradianceNum: [], // 拥有辐照度的场
    selectResult: [],
    projectList: [],
    isProjectType: true,
    allTitleDataObj: {},

    loading: true,
    activeKey: deptNum, //这是轮播图当前选中的场站
    countProgress: 0, //这是轮播滚到第几个
    isNext: false, //判断轮播图是否能点击下一个
    isCurveEchartsUpdate: new Date() * 1, //判断轮播组件echarts是否更新
  });

  const prefix = 'secondPowerCurve',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE, MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE];

  const setEcharts = (d = 'all') => {
    const { deptLoadObj, selectResult, activeProjectType } = state;
    let option = myChart
      ? getOption(
          d !== 'all'
            ? deptLoadObj[activeProjectType]?.children[d]
            : deptLoadObj[activeProjectType],
          selectResult,
          true,
          16,
          10,
          20,
          false,
          true,
          false,
        )
      : {};
    myChart && myChart.setOption(option, true);
  };

  const setMqtt = (mqttData, key) => {
    if (key === `${prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE.key}`) {
      //mqtt推来的曲线
      const time = mqttData[0]?.time || '';
      //如果是从总场站进来的
      _.forEach(mqttData, mq => {
        const oldSlide = state.allTitleDataObj[mq?.deptNum || ''];
        if (!oldSlide) return;
        _.forEach(mq?.list || [], item => {
          const _code = item.code,
            loadCode = state.deptLoadObj[oldSlide.projectType].loadChildren[_code];
          if (loadCode && !loadCode?.listObj[time]) {
            state.deptLoadObj[oldSlide.projectType].loadChildren[_code].listObj[time] = {
              time,
              value: Number(item?.value || 0),
            };
          }
          if (
            state.deptLoadObj[oldSlide.projectType]?.children[mq?.deptNum] &&
            state.deptLoadObj[oldSlide.projectType].children[mq?.deptNum].loadChildren[_code]
          ) {
            state.deptLoadObj[oldSlide.projectType].children[mq?.deptNum].loadChildren[
              _code
            ].listObj[time] = {
              time,
              value: Number(item?.value || 0),
            };
          }
        });
      });
      state.isCurveEchartsUpdate = new Date() * 1; //时间戳用来判断是否更新轮播组件
      setEcharts();
    } else {
      //mqtt推来的标题
      _.forEach(mqttData, item => {
        const _old = state.allTitleDataObj[item?.deptNum];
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
            if (state.deptLoadObj[_old.projectType].nodeChildren[code]) {
              if (code === 'total_fan_avg_speed') {
                state.deptLoadObj[_old.projectType].nodeChildren[code].val = Number(value);
              } else if (code === 'irradiance') {
                state.deptLoadObj[_old.projectType].nodeChildren[code].val =
                  state.irradianceNum?.length === 1
                    ? Number(value)
                    : state.deptLoadObj[_old.projectType]?.nodeChildren[code]?.val +
                      Number(value / state.irradianceNum?.length);
              } else {
                state.deptLoadObj[_old.projectType].nodeChildren[code].val =
                  state.deptLoadObj[_old.projectType]?.nodeChildren[code]?.val -
                  Number(_old?.nodeChildren[code]?.val || 0) +
                  Number(value || 0);
              }
            }
            if (state.deptLoadObj[_old.projectType]?.children[item?.deptNum]) {
              state.deptLoadObj[_old.projectType].children[item?.deptNum].nodeChildren[
                code
              ].val = Number(value);
            }

            state.allTitleDataObj[item?.deptNum].nodeChildren[code].val = value; //初始化每个场重新赋值
          });
        }
      });
    }
  };

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  const getOptionFun = (data = []) => {
    const fzd = ['irradiance'];
    let _deptLoadObj = {},
      _irradianceNum = [],
      _allTitleDataObj = {};
    _.forEach(data, item => {
      let newSlide = {
        loadChildren: {},
        nodeChildren: {},
        ...(item || {}),
      };

      _allTitleDataObj[item?.deptNum] = { projectType: item?.projectType || '', nodeChildren: {} };
      _.forEach(item?.nodeList || [], _n => {
        _allTitleDataObj[item?.deptNum].nodeChildren[_n?.key] = { ..._n };
        newSlide.nodeChildren[_n?.key] = { ...(_n || {}) };
      });

      _.forEach(item?.dataList || [], _n => {
        let listObj = {};
        _.forEach(_n?.list || [], _l => {
          listObj[_l?.time] = { ...(_l || {}) };
        });
        newSlide.loadChildren[_n?.key] = {
          ...(_n || {}),
          listObj,
          yAxisIndex: _n?.key === 'total_fan_avg_speed' || _n?.key === 'irradiance' ? 1 : 0,
        };
      });
      if (!_deptLoadObj[item?.projectType]) {
        _deptLoadObj[item?.projectType] = {
          projectType: item?.projectType || '',
          loadChildren: {},
          nodeChildren: {},
          deptNum: 'all',
          irradianceNum: {},
          children: {
            [item?.deptNum]: { ...(newSlide || {}) },
          },
        };
      } else {
        _deptLoadObj[item?.projectType].children[item?.deptNum] = { ...(newSlide || {}) };
      }

      if (item.nodeList?.length) {
        _.forEach(item.nodeList || [], _n => {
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
                isK.listObj[_l?.time].value += Number(_l?.value || 0);
              } else {
                isK.listObj[_l?.time] = { time: _l?.time, value: Number(_l?.value || 0) };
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
      _.forEach(Object.values(_d?.nodeChildren || {}), _n => {
        if (fzd?.includes(_n?.key) && _irradianceNum?.length > 1) {
          _n.val = _n?.val / _irradianceNum?.length;
        }
        if (_n?.key === 'total_fan_avg_speed') {
          _n.val = _n?.val / Object.keys(_d?.children || {})?.length || 1;
        }
      });
      _.forEach(Object.values(_d?.loadChildren || {}), _n => {
        if (fzd?.includes(_n?.key) && _irradianceNum?.length > 1) {
          _.forEach(Object.values(_n?.listObj || {}), _l => {
            _l.value = _l?.value / _irradianceNum?.length;
          });
        }
        if (_n?.key === 'total_fan_avg_speed') {
          _.forEach(Object.values(_n?.listObj || {}), _l => {
            _l.value = _l?.value / Object.keys(_d?.children || {})?.length || 1;
          });
        }
      });
    });
    state.deptLoadObj = _deptLoadObj;
    state.irradianceNum = _irradianceNum;
    state.allTitleDataObj = _allTitleDataObj;
  };

  const onInit = async () => {
    let _projectList = [];
    deptList.forEach(_d => {
      if (_d?.projectType && !_projectList?.includes(_d?.projectType)) {
        _projectList.push(_d?.projectType || '');
      }
    });
    state.projectList = _projectList;
    //初始化赋值
    state.loading = true;
    const response = await getStationSide(URL_REQUEST_ENUM.PV_CONTROL, { deptNums: checkDeptList });
    if (response?.statusCode === HttpCode.SUCCESS) {
      getOptionFun(response?.loadCure || []);
    }
    state.loading = false;
    if (chartRef.current) {
      myChart = echarts.init(chartRef.current);
    }

    setEcharts();
    monitorMqtt();
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  useEffect(() => {
    onInit();
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
      clearMqtt({ list: MQTT_LIST, prefix });
    };
  }, []);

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

  const changeEcharts = _deptNum => {
    //轮播点击
    state.activeKey = _deptNum;
    setEcharts(_deptNum);
  };

  const activeProjectTypeFun = (text = '') => {
    state.isProjectType = false;
    setTimeout(() => {
      state.activeProjectType = text;
      state.activeKey = 'all';
      state.countProgress = 0;
      state.isNext = false;
      state.isCurveEchartsUpdate = new Date() * 1; //时间戳用来判断是否更新轮播组件
      setEcharts();
      state.isProjectType = true;
    }, 100);
  };
  return (
    <div className={styles.PowerCurve}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spinStyle} />
      ) : (
        <Fragment>
          {Object.keys(state.deptLoadObj[state.activeProjectType]?.children || {}).length ? (
            <Fragment>
              <div className={styles.PowerCurve_chartBox}>
                {!deptInfo?.projectType && state.projectList?.length > 1 ? (
                  <div className={styles.PowerCurve_chartBox_switch}>
                    {['风电', '光伏'].map(_v => {
                      return (
                        <span
                          key={_v}
                          className={state.activeProjectType === _v ? styles.active_switch : ''}
                          onClick={() => activeProjectTypeFun(_v)}
                        >
                          {_v}
                        </span>
                      );
                    })}
                  </div>
                ) : null}
                <div className={styles.right_title}>
                  {Object.values(
                    state?.activeKey !== 'all'
                      ? state.allTitleDataObj[state.activeKey]?.nodeChildren || {}
                      : state.deptLoadObj[state.activeProjectType]?.nodeChildren || {},
                  ).map((item, index) => {
                    const { name = '', val = '', color = '', key = '' } = item;
                    return (
                      <div key={index}>
                        <div
                          className={state.selectResult.includes(name) ? styles.greyColor : null}
                          onClick={() => legendClick(item)}
                        >
                          <div className={styles.title_wrap}>
                            <span style={{ backgroundColor: color }} />
                            {name || ''}
                          </div>
                          <div className={styles.num_wrap}>
                            {/* 判断等于辐照度，并且带有辐照度的场站长度 > 0才行 */}
                            {key === ENUM_TITLE.IRRADIANCE &&
                            state.irradianceNum?.length &&
                            state.activeKey === 'all'
                              ? (Number(val) / state.irradianceNum.length).toFixed(2)
                              : Number(val).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className={styles.chart_wrap} ref={chartRef} />
              </div>
              <Fragment>
                {checkDeptList?.length && state.isProjectType ? (
                  <div className={styles.PowerCurve_cut}>
                    <div className={styles.cut_wrap}>
                      <MyIcon
                        type="iconios-arrow-down"
                        className={`${styles.cutStyle} ${
                          state.countProgress === 0 ? styles.disable : ''
                        }`}
                        onClick={() => {
                          carouselRef.current.prev();
                        }}
                      />
                    </div>
                    <div className={styles.carousel_wrap}>
                      <Carousel
                        ref={carouselRef}
                        slidesToShow={6}
                        slidesToScroll={6}
                        dots={false}
                        accessibility={true} //可通过键盘控制
                        afterChange={progress => {
                          (state.countProgress = progress),
                            (state.isNext =
                              progress ===
                              Object.keys(
                                state.deptLoadObj[state.activeProjectType]?.children || {},
                              ).length -
                                5);
                        }}
                        infinite={false}
                      >
                        {[]
                          .concat(
                            state.deptLoadObj[state.activeProjectType],
                            Object.values(
                              state.deptLoadObj[state.activeProjectType]?.children || {},
                            ),
                          )
                          .map((item, index) => {
                            const _data = _.find(
                              deptList,
                              _item => _item?.deptNum === item?.deptNum,
                            );
                            return (
                              <Fragment key={index}>
                                <CurveEcharts
                                  changeEcharts={changeEcharts}
                                  data={{ ...item }}
                                  id={item?.deptNum}
                                  activeKey={state.activeKey}
                                  isUpdate={state.isCurveEchartsUpdate}
                                  name={_data?.deptName || '全部场站'}
                                />
                              </Fragment>
                            );
                          })}
                      </Carousel>
                    </div>
                    <div className={styles.cut_wrap}>
                      <MyIcon
                        type="iconios-arrow-down1"
                        className={`${styles.cutStyle} ${state.isNext ? styles.disable : ''}`}
                        onClick={event => {
                          state.isNext ? event.preventDefault : carouselRef.current.next();
                        }}
                      />
                    </div>
                  </div>
                ) : null}
              </Fragment>
            </Fragment>
          ) : (
            <JKEmpty isBorder={false} icon={ImageRes.work_empty} description={'暂无数据'} />
          )}
        </Fragment>
      )}
    </div>
  );
}

PowerCurveTwo.propTypes = {
  checkDeptList: PropTypes.array,
};

export default connect(({ PhotovoltaicTV }) => ({
  deptNum: PhotovoltaicTV?.deptNum || '', //当前的场
  deptList: PhotovoltaicTV?.deptList || '', //所有场站
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(PowerCurveTwo, () => true));
