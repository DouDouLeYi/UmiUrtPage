import React, { useEffect } from 'react';
import ReactEcharts from 'echarts-for-react';
import { getOption } from './helper';
import styles from './index.less';

const DetailChart: React.FC = () => {
  useEffect(() => {
    getOption();
  }, []);

  return (
    <div className={styles.echart}>
      <ReactEcharts
        option={getOption()}
        style={{
          height: '100%',
        }}
      />
    </div>
  );
};

export default DetailChart;
