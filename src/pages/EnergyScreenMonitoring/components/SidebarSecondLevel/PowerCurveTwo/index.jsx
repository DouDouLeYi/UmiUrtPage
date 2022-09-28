import React, { useRef, useEffect, Fragment, memo, useState } from 'react';
import { useReactive, useMap, useUpdateEffect } from 'ahooks';
import { Carousel, Spin } from 'antd';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getStationSide } from '@/services/monitoring';
import { HttpCode } from '#/utils/contacts';
import { getOption } from '@/pages/EnergyScreenMonitoring/components/EquipmentSecondLevel/helper';
import { getSwiperEcharts, numAdd, onFourReserved } from './helper';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import NowTime from '@/components/NowTime';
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
import { getDvaApp } from 'umi';

const ENUM_TITLE = {
  TOTAL_ACTIVE_POWER: 'total_active_power', //实际功率
  IRRADIANCE: 'irradiance', //辐照度
};

//每一个echarts
function CurveEcharts({ changeEcharts, data, id, activeKey, name = '', isUpdate, nodeList }) {
  const curveRef = useRef('');
  let myCurve = null;
  const dataList = [];
  nodeList.forEach((item) => {
    const isEchar = [...(data?.dataList ?? [])].find((v) => v.name === item.name);
    isEchar && dataList.push(isEchar);
  });
  const getOptionFun = async () => {
    myCurve = echarts.init(curveRef.current);
    let option = getSwiperEcharts(dataList, nodeList, -30, 5, -30, true, false, name);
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
        className={`${styles.curve_wrap} ${
          activeKey === id || activeKey === null ? '' : styles.zzStyle
        }`}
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

function PowerCurveTwo({ checkDeptList, lineList, deptNum, deptList, disPlay }) {
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode ?? '';
  const chartRef = useRef('');
  const carouselRef = useRef(null);

  const state = useReactive({
    selectResult: [],
    data: {}, //所有场站的曲线数组
    loading: true,
    activeKey: deptNum, //这是轮播图当前选中的场站
    countProgress: 0, //这是轮播滚到第几个
    codeArr: [],
    isNext: false, //判断轮播图是否能点击下一个
    lineList, //总场站曲线数组
    isCurveEchartsUpdate: new Date() * 1, //判断轮播组件echarts是否更新
  });

  const [titleMapObj, setTitleMapObj] = useState(new window.Map()); //渲染总场站标题
  const [totalTitle] = useMap(); //总场站存储标题结构
  const [mapObj] = useMap(); //所有场站存储标题结构
  const [titleMap] = useMap(); //
  const [copyArr, setCopyArr] = useState([]);

  const prefix = 'secondPowerCurve',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE, MQTT_ENUM.ENUM_MAIN_POWERCURVE_TITLE];

  const setEcharts = (nodeList = []) => {
    const { selectResult, lineList } = state;
    let resultData = lineList.filter((val) => {
      return !selectResult.includes(val.name);
    });
    //传入辐照度场站个数，求辐照度平均
    let option = myChart
      ? getOption([...resultData], nodeList, true, 30, 10, 35, false, true, false)
      : {};
    myChart && myChart.setOption(option, true);
  };

  const setMqtt = (mqttData, key) => {
    if (key === `${prefix}${MQTT_ENUM.ENUM_MAIN_POWERCURVE_LINE.key}`) {
      //mqtt推来的曲线
      const time = mqttData[0]?.time || '';
      if (deptNum === 'all') {
        //如果是从总场站进来的
        _.forEach(mqttData, ({ list = [], deptNum: _deptNum }) => {
          _.forEach(list, (item) => {
            const _code = item.code;
            _.forEach(state.data, (val) => {
              //让所有场站添加新时间戳
              if (_deptNum === val?.deptNum) {
                //如果场站相等的话
                if (_code === ENUM_TITLE.TOTAL_ACTIVE_POWER) {
                  //实际功率
                  val?.dataList[0].list.push({ time, value: item?.value || '' });
                } else {
                  val?.dataList[1].list.push({ time, value: item?.value || '' });
                }
              }
            });
          });
        });
        state.isCurveEchartsUpdate = new Date() * 1; //时间戳用来判断是否更新轮播组件
        state.data = state.data;
        setEcharts([...(titleMapObj.values() || [])]);
      }
    } else {
      //mqtt推来的标题
      if (deptNum === 'all') {
        //如果是从总场站进来的
        _.forEach(mqttData, (mqttSlide) => {
          const _old = mapObj.get(mqttSlide?.deptNum) || {}; //获取这个场站的老辐照度和功率曲线
          if (Object.keys(_old || {})?.length) {
            _.forEach(mqttSlide?.dataList, ({ code, value }) => {
              mapObj.set(mqttSlide?.deptNum, {
                ...mapObj.get(mqttSlide?.deptNum),
                [code]: { ...mapObj.get(mqttSlide?.deptNum)[code], val: value },
              }); //初始化每个场重新赋值

              const _new =
                (totalTitle.get(code)?.val || 0) - (_old[code]?.val || 0) * 1 + value * 1; //总值-旧值+新值

              totalTitle.set(code, { ...totalTitle.get(code), val: onFourReserved(_new) }); //总场站辐照度和功率曲线从新求和
            });
          }
        });
        if (state.activeKey === 'all') {
          //轮播图点击的是总场站直接替换
          setTitleMapObj(new window.Map([...totalTitle]));
        } else {
          //如果是别的场站
          _.forEach(mapObj.get(state.activeKey), (item) => {
            //获取当前选中的场站，赋值
            titleMapObj.set(item.key, { ...item });
          });
          setTitleMapObj(new window.Map([...titleMapObj]));
        }
      } else {
        //从单个场站进来的
        _.forEach(mqttData, (mqttSlide) => {
          if (checkDeptList.includes(mqttSlide?.deptNum)) {
            //先判断是否在当前场站
            _.forEach(mqttSlide?.dataList || [], ({ code, value }) => {
              titleMapObj.set(code, { ...titleMapObj.get(code), val: onFourReserved(value) });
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

  const request = async () => {
    //初始化赋值
    state.loading = true;
    const response = await getStationSide(URL_REQUEST_ENUM.ENERGYSTORAGE, {
      deptNums: checkDeptList,
      dataPositionEnum: 'SECONDARY_PAGE',
      menuCode,
    });
    if (response?.statusCode === HttpCode.SUCCESS) {
      const data = [...response?.powerCurve] || [];
      if (data?.length) {
        state.data = [{ dataList: lineList, deptNum: 'all', nodeList: [] }, ...data]; //存储所有场站的功率曲线
      }
      //循环所有场站, 求标题总和
      let _newTitleTotal = {};
      data?.forEach((d) => {
        d?.nodeList?.forEach((ds) => {
          if (_newTitleTotal[ds?.label]) {
            _newTitleTotal[ds?.label].val = String(
              // Number(ds?.val || '0') + Number(_newTitleTotal[ds?.label]?.val || '0'),
              numAdd(ds?.val || '0', _newTitleTotal[ds?.label]?.val || '0'),
            );
          } else {
            _newTitleTotal[ds?.label] = { ...ds };
          }
        });
        mapObj.set(d.deptNum, [...(d?.nodeList ?? [])]);
      });
      const copyArray = [];
      _.forEach(
        Object.values(_newTitleTotal)?.sort((a, b) => b?.sort - a?.sort),
        (item, index) => {
          copyArray.push(item);
          state.codeArr.push(item.key);
          titleMapObj.set(item.key, { ...item });
          totalTitle.set(item.key, { ...item });
          if (!!index) {
            state.selectResult.push(item?.name || '');
          }
        },
      );
      setCopyArr([...copyArray]);
      setTitleMapObj(new window.Map([...titleMapObj]));
    }
    state.loading = false;
    if (chartRef.current) {
      myChart = echarts.init(chartRef.current);
    }
    const nodeListRef =
      (response.powerCurve ?? []).find((v) => v?.nodeList?.length === 2)?.nodeList ??
      response?.powerCurve[0]?.nodeList ??
      [];
    setEcharts(nodeListRef);
    monitorMqtt();
  };

  const _onResize = () => {
    myChart && myChart.resize();
  };

  useEffect(() => {
    request();
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
      clearMqtt({ list: MQTT_LIST, prefix });
    };
  }, []);

  const legendClick = (val) => {
    //图标点击
    const arr = [];
    [...(titleMapObj.values() || [])].forEach((l) => {
      if (val?.name !== l?.name) {
        arr.push(l?.name || '');
      }
    });
    state.selectResult = arr;
    setEcharts([...(titleMapObj.values() || [])]);
  };

  const changeEcharts = (_deptNum) => {
    state.loading = true;
    //轮播点击
    const _data = _.find(state.data, (item) => item.deptNum === _deptNum);
    state.activeKey = _deptNum;
    state.lineList = _data.dataList; //切换曲线
    titleMap.clear();
    const codeArray = [],
      selectResultArray = [];
    if (_deptNum === 'all') {
      setTitleMapObj(new window.Map([...totalTitle]));
      _.forEach(copyArr, (item, index) => {
        codeArray.push(item.key);
        if (!!index) {
          selectResultArray.push(item.name);
        }
      });
    } else {
      _.forEach(mapObj.get(_deptNum), (item) => {
        titleMap.set(item.key, { ...item });
      });
      setTitleMapObj(new window.Map([...titleMap]));
      _.forEach(mapObj.get(_deptNum), (item, index) => {
        codeArray.push(item.key);
        if (!!index) {
          selectResultArray.push(item.name);
        }
      });
    }
    state.codeArr = _.cloneDeep([...codeArray]);
    state.selectResult = _.cloneDeep([...selectResultArray]);
    state.loading = false;
    setEcharts([...(_data.nodeList || [])]);
  };

  return (
    <div className={styles.PowerCurve}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spinStyle} />
      ) : (
        <Fragment>
          {state.data.length ? (
            <Fragment>
              <div className={styles.PowerCurve_chartBox}>
                <div className={styles.chart_wrap} ref={chartRef} />
                <div className={styles.right_title}>
                  <NowTime />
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
              {disPlay === 'all' ? (
                <Fragment>
                  {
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
                          afterChange={(progress) => {
                            (state.countProgress = progress),
                              (state.isNext = progress === state.data.length - 6);
                          }}
                          infinite={false}
                        >
                          {state.data.map((item, index) => {
                            const _data = _.find(
                              deptList,
                              (_item) => _item?.deptNum === item?.deptNum,
                            );
                            return (
                              <Fragment key={index}>
                                <CurveEcharts
                                  changeEcharts={changeEcharts}
                                  data={{ ...item }}
                                  id={item?.deptNum}
                                  activeKey={state.activeKey}
                                  isUpdate={state.isCurveEchartsUpdate}
                                  name={_data?.deptName || ''}
                                  nodeList={[...(titleMapObj.values() || [])]}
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
                          onClick={(event) => {
                            state.isNext ? event.preventDefault : carouselRef.current.next();
                          }}
                        />
                      </div>
                    </div>
                  }
                </Fragment>
              ) : null}
            </Fragment>
          ) : (
            <JKEmpty
              isPadding={false}
              isBorder={false}
              isCenter={true}
              icon={ImageRes.work_empty}
              description={'暂无数据'}
            />
          )}
        </Fragment>
      )}
    </div>
  );
}

PowerCurveTwo.propTypes = {
  checkDeptList: PropTypes.array,
  lineList: PropTypes.array,
};

export default connect(({ PhotovoltaicTV, PhotovoltaicTVMqtt }) => ({
  deptNum: PhotovoltaicTV?.deptNum || '', //当前的场
  deptList: PhotovoltaicTV?.deptList || '', //所有场站
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
  lineList: PhotovoltaicTVMqtt?.lineList || [], //功率曲线
  disPlay: PhotovoltaicTV?.disPlay || '',
}))(memo(PowerCurveTwo, () => true));
