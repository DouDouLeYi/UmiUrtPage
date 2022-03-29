import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import styles from './index.less';
import * as echarts from 'echarts/lib/echarts';
import 'echarts/lib/component/tooltip';
import 'echarts/lib/component/title';
import 'echarts/lib/component/grid';
import 'echarts/lib/chart/line';
import 'echarts/lib/component/legend';
import { getOptionF } from './helper';
import { useSetState } from 'ahooks';

let myEcharts = null;
function EChartsItem(props) {
  const echartsDom = useRef(null);
  const { pageItem } = props;
  let timer = null;
  const [state, setState] = useSetState({
    checkObj: {},
    eChartsLabelList: [],
    eChartsSeriesList: [],
  });

  // 页面大小发生改变更新echarts大小
  const onResizeChange = () => {
    myEcharts && myEcharts?.resize();
    timer = setTimeout(() => {
      myEcharts && myEcharts.resize();
      clearTimeout(timer);
    }, 100);
  };

  useEffect(() => {
    if (myEcharts) {
      myEcharts.dispose();
    }
    myEcharts = echarts.init(echartsDom?.current);
    let obj = getOptionF({ pageItem });
    myEcharts && myEcharts.setOption(obj?.option || {});
    setState({
      checkObj: obj?.checkObj || {},
      eChartsLabelList: Object.values(obj?.checkObj || {}),
      eChartsSeriesList: [...(obj?.option?.series || {})],
    });
    window.addEventListener('resize', onResizeChange, false);
    return () => {
      window.removeEventListener('resize', onResizeChange, false);
      clearTimeout(timer);
    };
  }, [pageItem]);

  // 更新echarts
  const handleECharts = (checkObj) => {
    let option = (myEcharts && myEcharts?.getOption()) || {};
    option.series = state.eChartsSeriesList?.filter((_s) =>
      Object.keys(checkObj || {})?.includes(_s?.code),
    );

    myEcharts && myEcharts?.setOption({ ...(option || {}) }, true);
  };

  // 设置选中是否要展示的点位
  const handleToggle = (slide = {}) => {
    let checkObj = { ...(state.checkObj || {}) };
    const { code = '' } = slide,
      checkObjLeng = Object.keys(checkObj)?.length;
    if (checkObjLeng === state.eChartsLabelList?.length) {
      checkObj = {};
    }
    const isHas = Object.keys(checkObj[code] || {})?.length;
    if (isHas) delete checkObj[code];
    else checkObj[code] = { ...(slide || {}) };

    if (!Object.keys(checkObj)?.length) {
      state.eChartsLabelList?.forEach((_e) => {
        checkObj[_e?.code] = { ...(_e || {}) };
      });
    }

    setState({
      checkObj,
    });
    handleECharts(checkObj);
  };

  return (
    <div style={{ height: '100%' }}>
      <div
        ref={echartsDom}
        key={`EChartsItem-${pageItem?.assetNum}`}
        style={{ width: '100%', height: 400 }}
      />
      <div className={styles.voltageCom}>
        {state.eChartsLabelList?.length > 0
          ? state.eChartsLabelList?.map((item) => {
              return (
                <div
                  className={styles.voltage}
                  key={`${item?.code || ''}-${pageItem?.assetNum}`}
                  onClick={() => handleToggle(item)}
                  style={
                    Object.keys(state.checkObj[item?.code] || {})?.length
                      ? { opacity: '1' }
                      : { opacity: '0.2' }
                  }
                >
                  <div
                    className={styles.voltageSignal}
                    style={{ backgroundColor: item?.itemStyle?.color }}
                  />
                  <div
                    style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {item?.name || ''}
                    {item?.unit ? `(${item.unit})` : ''}
                  </div>
                </div>
              );
            })
          : null}
      </div>
    </div>
  );
}

EChartsItem.propTypes = {
  pageItem: PropTypes.object,
};
export default EChartsItem;
