import React, { useEffect, useRef } from 'react';
import { getOption } from '../helper';
import PropTypes from 'prop-types';
import styles from '../style.less';
import * as AAAA from 'echarts';
let myChart = null;

export default function Tendency({ optionData }) {
  const tendencyRef = useRef();

  const _onResize = () => {
    setTimeout(() => {
      myChart && myChart.resize();
    }, 500);
  };

  useEffect(() => {
    myChart = AAAA.init(tendencyRef.current);
    optionData?.length && myChart.setOption(getOption(optionData));
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
    };
  }, []);

  return <div style={{ width: '80%', height: '50px' }} ref={tendencyRef} />;
}

Tendency.propTypes = {
  optionData: PropTypes.array,
};
