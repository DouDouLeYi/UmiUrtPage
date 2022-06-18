import React, { useEffect, Fragment, memo, useState, forwardRef } from 'react';
import { useReactive } from 'ahooks';
import { Spin } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import { getPVOperationIndex } from '@/services/centralizedControl';
import { getDecimals } from '@/pages/PhotovoltaicPV/helper';
import Tendency from '@/pages/PhotovoltaicPV/components/SidebarSecondLevel/OperatingIndexTwo/components/Tendency';
import { OnHistory } from '#/utils/interactive';
import { ImageRes } from '@/assets/img/control/index';
import { HttpCode } from '#/utils/contacts';
import { projectTypeCodeModal } from './helper';
import { CODE_ENUM } from '@/pages/PhotovoltaicPV/components/SidebarSecondLevel/OperatingIndexTwo/helper';
import { isEmptyString } from '@/pages/Centralized/helper';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import JKEmpty from '@/components/JKEmpty';
import _ from 'lodash';
import styles from './style.less';

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});

const OperatingIndexTwo = forwardRef((props = {}) => {
  const { selectDeptObj = {}, deptInfo = {}, menuCode = '' } = props;
  let deptList = Object.values(selectDeptObj || {});
  /**
   * @param codeArr //以id为key值存储的数组
   * @param countUnits //单位val总值
   * @param prTotal //pr总数量
   * @param prTendencyTotal //pr趋势数组总和
   *
   */

  const state = useReactive({
    codeArr: [],
    loading: true,
    countUnits: {},
    errorMsg: '',
    prTotal: null,
    prTendencyTotal: [],
    selectFlag: null,
    projectList: [],
    activeProjectType: props?.activeProjectType || { name: '光伏', key: 'gf' },
    activeList: [],
  });

  const [mapObj, setMapObj] = useState(new window.Map()); //以设备值code为key值，存储所有设备值总和

  const setCountUnits = () => {
    let countUnits = {};
    let _prSum = 0;
    _.forEach(state.dataList, ({ deptNum = '', data = ([] = []), projectType = '' }) => {
      state.codeArr.push(deptNum);
      state.countUnits = countUnits;
      if (state.activeProjectType?.name !== projectType) return;
      _.forEach(data, (item) => {
        const isPr = item?.code === CODE_ENUM.PR && item?.val;
        if (countUnits[item.code]) {
          countUnits[item.code] += Number(item.val);
          isPr && _prSum++;
        } else {
          countUnits[item.code] = Number(item.val);
          if (isPr) _prSum = 1;
        }
      });
      state.countUnits = countUnits;
      state.prTotal = _prSum;
      mapObj.set(deptNum, { data, projectType, deptNum });
      setMapObj(new window.Map([...mapObj]));
    });
  };

  const request = async () => {
    state.loading = true;
    const response = await getPVOperationIndex({
      deptNums: Object.keys(selectDeptObj || {}),
      menuCode,
    });

    if (response?.statusCode === HttpCode.SUCCESS) {
      if (!response.dataList?.length) {
        state.errorMsg = '暂无数据';
        state.loading = false;
        return;
      }
      state.dataList = response?.dataList || [];

      //获取第一个场站的pr趋势的下标
      const _tendencyIndex = _.findIndex(
        response.dataList[0]?.data,
        (item) => item.code === CODE_ENUM.PRLOADCURELIST,
      );

      // 循环所有场站，求时间总和
      state.prTendencyTotal = _.reduce(
        response.dataList || [],
        (arr, { data = [] }, index) => {
          if (index) {
            _.forEach(data, () => {
              _.forEach(
                data[_tendencyIndex].val.length ? JSON.parse(data[_tendencyIndex].val) : [],
                (_item, i) => {
                  const _sum = arr[i]?.value * 1 + _item?.value * 1;
                  if (arr[i]?.value !== undefined)
                    arr[i].value = Number.isInteger(_sum) ? String(_sum) : _sum.toFixed(2);
                },
              );
            });
          }
          return arr;
        },
        _.cloneDeep(
          response.dataList[0]?.data[_tendencyIndex].val?.length
            ? JSON.parse(response.dataList[0]?.data[_tendencyIndex].val)
            : [],
        ),
      );
    } else {
      state.errorMsg = response?.message || '暂无数据';
    }
    state.loading = false;
  };

  const setMqtt = (mqttData) => {
    //连接mqtt
    let flag = false;
    _.forEach(mqttData, ({ deptNum = '', dataList = [] }) => {
      _.forEach(dataList, (item) => {
        const _code = item?.code; //获取code
        const origData = mapObj.get(deptNum);
        if (origData) {
          const _index = _.findIndex(origData?.data || [], (_item) => _item.code === _code); //获取mqtt推过来要更改的下标
          if (_index < 0) return;
          const arr = mapObj.get(deptNum).data;
          state.countUnits[_code] =
            (state.countUnits[_code] || 0) * 1 -
            (arr[_index]?.val || 0) * 1 +
            (item?.value || 0) * 1;
          arr[_index].val = item?.value || '';
          mapObj.set(deptNum, { ...origData, data: [...arr] });
          flag = true;
        }
      });
    });
    if (flag) {
      setCountUnits();
    }
  };

  const prefix = 'secondOperatingIndex',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_OPERATING_INDEX];

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  const _onResize = () => {
    cache.clearAll();
  };

  const activeProjectTypeFun = (obj = { name: '光伏', key: 'gf' }) => {
    state.activeProjectType = obj;
    state.activeList = [].concat(
      [],
      obj?.key
        ? deptList?.filter((_d) => projectTypeCodeModal[_d?.projectType] === obj?.key)
        : deptList,
    );
    setCountUnits();
  };

  useEffect(async () => {
    let _projectList = [];
    deptList.forEach((_d) => {
      if (_d?.projectType && !_projectList?.includes(_d?.projectType)) {
        _projectList.push(_d?.projectType || '');
      }
    });
    state.projectList = _projectList;
    await request();
    activeProjectTypeFun(props?.activeProjectType);
    monitorMqtt();
    window.addEventListener('resize', _onResize, false);
    return () => {
      cache.clearAll();
      window.removeEventListener('resize', _onResize, false);
      clearMqtt({ list: MQTT_LIST, prefix });
    };
  }, []);

  const goPhotovoltaic = (obj) => {
    OnHistory({
      path:
        obj?.projectType === '光伏' ? '/photovoltaic/PVMonitor' : '/photovoltaic/StationMonitor',
      params: {
        qid: obj?.deptNum || '',
        qn: obj?.deptId || 0,
      },
      openType: 1,
    });
    state.selectFlag = obj?.deptNum;
  };

  const rowRenderer = ({ index, key, parent, style }) => {
    const deptSlide = state.activeList[index] || {},
      deptData = mapObj.get(deptSlide?.deptNum) || {},
      dataList = deptData?.data || [];
    return (
      <VCellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
        {({ measure, registerChild }) => (
          <ul
            ref={registerChild}
            style={style}
            onLoad={measure}
            className={`${styles.ul_wrap} ${
              state.codeArr[index] === state.selectFlag ? styles.slectStyle : null
            } ${state.activeProjectType?.key !== 'gf' ? styles.ul_flexwrap : ''}`}
            onClick={() => goPhotovoltaic(state.activeList[index])}
          >
            <li>{deptSlide?.deptName || ''}</li>
            {dataList.map((item, i) => {
              if (item.code === CODE_ENUM.PRLOADCURELIST) {
                return state.activeProjectType?.key === 'gf' ? (
                  <li key={i}>
                    <Tendency optionData={item.val?.length ? JSON.parse(item.val) : []} />
                  </li>
                ) : null;
              } else if (item.code === CODE_ENUM.PR) {
                return state.activeProjectType?.key === 'gf' ? (
                  <li key={i}>
                    <span>
                      {!isNaN(isEmptyString(item))
                        ? (isEmptyString(item) * 1).toFixed(2)
                        : isEmptyString(item)}
                      {item?.unitName || ''}
                    </span>
                  </li>
                ) : null;
              } else {
                return (
                  <li key={i}>
                    {!isNaN(isEmptyString(item))
                      ? (isEmptyString(item) * 1).toFixed(2)
                      : isEmptyString(item)}
                    {item?.unitName || ''}
                  </li>
                );
              }
            })}
          </ul>
        )}
      </VCellMeasurer>
    );
  };

  //获取value
  const showValue = (value, num) => (!isNaN(value) ? getDecimals(value, num) : value);

  //获取总值
  const getUnits = (key) => state.countUnits[key];

  //展示value
  const getValue = (val) => (val ? val.toFixed(2) : '--');

  return (
    <div className={styles.operatingWrap}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spinStyle} />
      ) : state.codeArr?.length ? (
        <Fragment>
          {!deptInfo?.projectType && state.projectList?.length > 1 ? (
            <div className={styles.PowerCurve_chartBox_switch}>
              {[
                { name: '风电', key: 'fd' },
                { name: '光伏', key: 'gf' },
              ].map((_v) => {
                return (
                  <span
                    key={_v?.key}
                    className={state.activeProjectType?.key === _v?.key ? styles.active_switch : ''}
                    onClick={() => activeProjectTypeFun(_v)}
                  >
                    {_v?.name}
                  </span>
                );
              })}
            </div>
          ) : null}
          <ul
            className={`${styles.operatingWrap_title} ${
              state.activeProjectType?.key !== 'gf' ? styles.operatingWrap_flextitle : ''
            }`}
          >
            <li>场站</li>
            <li>接入容量</li>
            <li>日发电量</li>
            {state.activeProjectType?.key === 'gf' ? (
              <>
                <li>近30日Pr值趋势</li>
                <li>实时Pr值</li>
              </>
            ) : null}
          </ul>
          <ul
            className={`${styles.operatingWrap_sum} ${
              state.activeProjectType?.key !== 'gf' ? styles.operatingWrap_flexsum : ''
            }`}
          >
            <li>合计</li>
            <li>{getValue(showValue(getUnits(CODE_ENUM.ACCESS_CAPACITY), 100))}MW</li>
            <li>{getValue(showValue(getUnits(CODE_ENUM.TOTAL_DAILY_POWER), 100))}万kWh</li>
            {state.activeProjectType?.key === 'gf' ? (
              <>
                <li>
                  <Tendency optionData={state.prTendencyTotal} />
                </li>
                <li>
                  <span>{(getUnits(CODE_ENUM.PR) / state.prTotal).toFixed(2)}%</span>
                </li>
              </>
            ) : null}
          </ul>
          <div className={styles.operatingWrap_listWrap}>
            <AutoSizer>
              {({ height, width }) => (
                <VList
                  className={styles.listBox}
                  style={{ paddingRight: Object.keys(selectDeptObj)?.length > 7 ? '0px' : '6px' }}
                  height={height}
                  width={width}
                  rowHeight={50}
                  rowCount={state.activeList?.length}
                  overscanRowCount={1}
                  deferredMeasurementCache={cache}
                  rowRenderer={rowRenderer}
                />
              )}
            </AutoSizer>
          </div>
        </Fragment>
      ) : (
        <JKEmpty
          isBorder={false}
          icon={ImageRes[state.errorMsg.length > 0 ? 'system_error' : 'work_empty']}
          description={state.errorMsg.length > 0 ? state.errorMsg : '暂无数据'}
        />
      )}
    </div>
  );
});

export default memo(OperatingIndexTwo, () => true);
