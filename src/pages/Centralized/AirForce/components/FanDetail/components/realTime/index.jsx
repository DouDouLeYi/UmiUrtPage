import React, { useEffect, useRef, useState } from 'react';

import { getOption } from '../../helper';
import styles from '../../style.less';
import PropTypes from 'prop-types';

import * as echarts from 'echarts';

let myChart = null;

export default function RealTime({ data, rightData }) {
  const [selectResult, setSelectResult] = useState([]);
  const ref = useRef();

  const setEcharts = (arr) => {
    let resultData = data.filter((val) => !(arr ? arr : selectResult).includes(val.name));
    let option = myChart ? getOption([...resultData], true, rightData, 20, 30, 20) : {};
    myChart && myChart.setOption(option, true);
  };
  const _onResize = () => {
    myChart && myChart.resize();
  };

  useEffect(() => {
    myChart = echarts.init(ref.current);
    setEcharts();
    window.addEventListener('resize', _onResize, false);
    return () => {
      myChart && myChart.dispose();
      window.removeEventListener('resize', _onResize, false);
    };
  }, []);

  useEffect(() => {
    setEcharts();
  }, [data, rightData]);

  const legendClick = (val) => {
    let arr = [...selectResult];
    if (arr.includes(val.name)) {
      arr = arr.filter((bal) => bal != val.name);
    } else {
      arr.push(val.name);
    }
    setSelectResult([...arr]);
    setEcharts(arr);
  };
  return (
    <div className={styles.containerNext} style={{ background: 'transparent' }}>
      <div className={styles.header}>
        {rightData.map((val, index) => {
          return (
            <div
              key={`${index}`}
              className={selectResult.includes(val?.name || '') ? styles.greyColor : null}
              onClick={() => legendClick(val)}
            >
              <div className={styles.headerTop}>
                <span style={{ backgroundColor: val?.color || '' }} /> {val.name}
                <font>({val?.unit || ''})</font>
              </div>{' '}
              <div className={styles.headerBottom}>
                {val?.value?.length == 0 ? '- -' : val.value}
              </div>
            </div>
          );
        })}
      </div>
      <div ref={ref} style={{ flex: 1, height: '100%' }} />
    </div>
  );
}
RealTime.propTypes = {
  data: PropTypes.array,
  isLoading: PropTypes.bool,
  errorMsg: PropTypes.string,
  rightData: PropTypes.array,
};
