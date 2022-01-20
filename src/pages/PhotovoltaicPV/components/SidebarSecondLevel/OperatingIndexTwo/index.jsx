import React, { useEffect, Fragment, memo, useState } from 'react';
import { useReactive } from 'ahooks';
import { Spin } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import { getOperationIndex } from '@/services/pvControl';
import { getDecimals } from '@/pages/PhotovoltaicPV/helper';
import Tendency from './components/Tendency';
import { OnHistory } from '#/utils/interactive';
import { ImageRes } from '@/assets/img/control/index';
import { HttpCode } from '#/utils/contacts';
import { CODE_ENUM } from './helper';
import { isEmptyString } from '@/pages/Centralized/helper';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import JKEmpty from '@/components/JKEmpty';
import _ from 'lodash';
import { connect } from 'dva';
import styles from './style.less';

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});

function OperatingIndexTwo(props = {}) {
  const { checkDeptList, deptList, deptInfo } = props;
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
    activeProjectType: props?.activeProjectType,
  });

  const [mapObj, setMapObj] = useState(new window.Map()); //以设备值code为key值，存储所有设备值总和

  const request = async () => {
    state.loading = true;
    const response = await getOperationIndex({ deptNums: checkDeptList });

    if (response?.statusCode === HttpCode.SUCCESS) {
      const { countUnits } = state;
      let _prSum = 0;
      _.forEach(response.data, ({ deptNum = '', dataList = ([] = []), projectType = '' }) => {
        state.codeArr.push(deptNum);
        _.forEach(dataList, item => {
          const isPr = item?.code === CODE_ENUM.PR && item?.val;
          if (countUnits[item.code]) {
            countUnits[item.code] += (item.val * 1).toFixed(2) * 1;
            isPr && _prSum++;
          } else {
            countUnits[item.code] = (item.val * 1).toFixed(2) * 1;
            if (isPr) _prSum = 1;
          }
        });
        state.prTotal = _prSum;
        mapObj.set(deptNum, { dataList, projectType, deptNum });
      });

      setMapObj(new window.Map([...mapObj]));

      //获取第一个场站的pr趋势的下标
      const _tendencyIndex = _.findIndex(
        response.data[0]?.dataList,
        item => item.code === CODE_ENUM.PRLOADCURELIST,
      );

      // 循环所有场站，求时间总和
      state.prTendencyTotal = _.reduce(
        response.data,
        (arr, { dataList = [] }, index) => {
          if (index) {
            _.forEach(dataList, () => {
              _.forEach(
                dataList[_tendencyIndex].val.length ? JSON.parse(dataList[_tendencyIndex].val) : [],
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
          response.data[0]?.dataList[_tendencyIndex].val?.length
            ? JSON.parse(response.data[0]?.dataList[_tendencyIndex].val)
            : [],
        ),
      );
    } else {
      state.errorMsg = response?.message || '暂无数据';
    }
    state.loading = false;
  };

  const setMqtt = mqttData => {
    //连接mqtt
    _.forEach(mqttData, ({ deptNum = '', dataList = [] }) => {
      _.forEach(dataList, item => {
        const _code = item?.code; //获取code
        if (mapObj.get(deptNum)) {
          const _index = _.findIndex(mapObj.get(deptNum).dataList, _item => _item.code === _code); //获取mqtt推过来要更改的下标
          const arr = mapObj.get(deptNum).dataList;
          state.countUnits[_code] =
            state.countUnits[_code] * 1 - arr[_index].val * 1 + item?.value * 1;
          arr[_index].val = item?.value || '';
          mapObj.set(deptNum, { dataList: [...arr] });
        }
      });
    });
    setMapObj(new window.Map([...mapObj]));
  };

  const prefix = 'secondOperatingIndex',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_OPERATING_INDEX];

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  const _onResize = () => {
    cache.clearAll();
  };

  useEffect(() => {
    let _projectList = [];
    deptList.forEach(_d => {
      if (_d?.projectType && !_projectList?.includes(_d?.projectType)) {
        _projectList.push(_d?.projectType || '');
      }
    });
    state.projectList = _projectList;
    request();
    monitorMqtt();
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
      clearMqtt({ list: MQTT_LIST, prefix });
    };
  }, []);

  const goPhotovoltaic = deptNum => {
    //跳转到光伏页面
    OnHistory({
      path: '/photovoltaic/crystalBall',
      params: { qid: _.find(deptList, item => item.deptNum === deptNum)?.deptId || '' },
    });
    state.selectFlag = deptNum;
  };

  const rowRenderer = ({ index, key, parent, style }) => {
    let activeList = {};
    if (mapObj?.size) {
      _.forEach([...(mapObj?.values() || [])], _m => {
        if (_m?.projectType === state.activeProjectType) {
          activeList[_m?.deptNum] = { ...(_m || {}) };
        }
      });
    }
    return (
      <VCellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
        {({ measure, registerChild }) => (
          <ul
            ref={registerChild}
            style={style}
            onLoad={measure}
            className={`${styles.ul_wrap} ${
              state.codeArr[index] === state.selectFlag ? styles.slectStyle : null
            } ${state.activeProjectType === '风电' ? styles.ul_flexwrap : ''}`}
            onClick={() => goPhotovoltaic(state.codeArr[index])}
          >
            <li>
              <font>
                {_.find(
                  Object.values(activeList || {}),
                  item => item.deptNum === state.codeArr[index],
                )?.deptName || ''}
              </font>
            </li>
            {(activeList[state.codeArr[index]]?.dataList || []).map((item, i) => {
              if (item.code === CODE_ENUM.PRLOADCURELIST) {
                return state.activeProjectType === '光伏' ? (
                  <li key={i}>
                    <Tendency optionData={item.val?.length ? JSON.parse(item.val) : []} />
                  </li>
                ) : null;
              } else if (item.code === CODE_ENUM.PR) {
                return state.activeProjectType === '光伏' ? (
                  <li key={i}>
                    <span>
                      {!isNaN(isEmptyString(item))
                        ? (isEmptyString(item) * 1).toFixed(2)
                        : isEmptyString(item)}
                      {item.unit}
                    </span>
                  </li>
                ) : null;
              } else {
                return (
                  <li key={i}>
                    {!isNaN(isEmptyString(item))
                      ? (isEmptyString(item) * 1).toFixed(2)
                      : isEmptyString(item)}
                    {item.unit}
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
  const getUnits = key => state.countUnits[key];

  //展示value
  const getValue = val => (val ? val.toFixed(2) : '--');

  const activeProjectTypeFun = (text = '') => {
    state.activeProjectType = text;
  };

  return (
    <div className={styles.operatingWrap}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spinStyle} />
      ) : state.codeArr?.length ? (
        <Fragment>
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
          <ul
            className={`${styles.operatingWrap_title} ${
              state.activeProjectType === '风电' ? styles.operatingWrap_flextitle : ''
            }`}
          >
            <li>场站</li>
            <li>接入容量</li>
            <li>日发电量</li>
            {state.activeProjectType === '光伏' ? (
              <>
                <li>近30日Pr值趋势</li>
                <li>实时Pr值</li>
              </>
            ) : null}
          </ul>
          <ul
            className={`${styles.operatingWrap_sum} ${
              state.activeProjectType === '风电' ? styles.operatingWrap_flexsum : ''
            }`}
          >
            <li>合计</li>
            <li>{getValue(showValue(getUnits(CODE_ENUM.ACCESS_CAPACITY), 100))}MW</li>
            <li>{getValue(showValue(getUnits(CODE_ENUM.TOTAL_DAILY_POWER), 100))}kWh</li>
            {state.activeProjectType === '光伏' ? (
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
                  style={{ paddingRight: checkDeptList?.length > 7 ? '0px' : '6px' }}
                  height={height}
                  width={width}
                  rowHeight={50}
                  rowCount={
                    deptList?.filter(_d => _d?.projectType === state.activeProjectType)?.length
                  }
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
}

export default connect(({ PhotovoltaicTV }) => ({
  deptList: PhotovoltaicTV?.deptList || '', //所有场站
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(OperatingIndexTwo, () => true));
