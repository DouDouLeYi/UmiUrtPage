import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { useTRState } from '#/utils/trHooks';
import Placeholder from './Placeholder';
import ReactEcharts from 'echarts-for-react';
import styles from './index.less';
import { getOptions } from './helper';
import { Progress } from 'antd';
import { randomRgbColor } from '@/pages/PVStatisticsQuery/helper';

const Chart = forwardRef((props, ref) => {
  const { filterObj = {}, dataList = [] } = props;
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    dataList: [],
    errorMessage: '',
    percent: 0,
    loadCureObj: {},
    selectLabelObj: {},
  });
  const setPercent = (num = 0) => {
    setState({
      percent: num,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      setLoading,
      setPercent,
    };
  });

  useEffect(() => {
    if (!dataList?.length) return;
    const labelObj = {},
      selectLabelObj = {};
    dataList?.forEach((d) => {
      const timeName = `${d?.assetNum}${d?.label}`,
        filterSlide = Object.values(filterObj?.deviceFilter || {})[0],
        titleName = `${filterSlide?.selectedKeysPointObj?.[d?.assetNum]}-${
          filterSlide?.selectedPointKeysPointObj?.[d?.label]
        }`;
      labelObj[titleName] = {
        key: timeName,
        color: randomRgbColor(),
      };
      selectLabelObj[titleName] = {
        key: timeName,
        color: randomRgbColor(),
      };
    });
    setState({
      dataList,
      loadCureObj: labelObj,
      selectLabelObj,
    });
  }, [dataList]);

  const setLoading = async (bool, msg = '') => {
    setState({
      loading: bool,
      errorMessage: msg,
    });
  };

  const loadCureTabsClick = (text = '') => {
    const newSelectLabelObj = { ...state.selectLabelObj };
    if (newSelectLabelObj[text]) {
      delete newSelectLabelObj[text];
    } else {
      newSelectLabelObj[text] = { ...state.loadCureObj[text] };
    }
    setState({
      selectLabelObj: newSelectLabelObj,
    });
  };

  if (state.loading)
    return (
      <div className={styles.loadingcon}>
        <Progress width={78} type="circle" strokeColor="#18A0FB" percent={state.percent} />
        <span>数据加载中，预计等待1分钟...</span>
      </div>
    );
  if (!state?.dataList?.length) return <Placeholder />;
  return (
    <div className={styles.chart}>
      <div className={styles.echartsCon}>
        <ReactEcharts
          key={Date.now()}
          className={styles.reactEcharts}
          option={getOptions(state.dataList, filterObj, state.selectLabelObj)}
        />
        <div className={styles.label}>
          {Object.keys(state.loadCureObj || {})?.map((l) => {
            return (
              <div
                className={`${styles.label_slide} ${
                  !state.selectLabelObj[l] ? styles.label_slideOpc : ''
                }`}
                key={l}
                onClick={() => loadCureTabsClick(l)}
              >
                <span
                  className={styles.label_slide_icon}
                  style={{ borderColor: state.loadCureObj[l]?.color || '' }}
                />
                <span>{l}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});
export default Chart;
