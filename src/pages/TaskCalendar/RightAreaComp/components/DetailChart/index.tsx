import React, { useEffect } from 'react';
import ReactEcharts from 'echarts-for-react';
import { getOption } from './helper';
import styles from './index.less';

const DetailChart: React.FC = () => {
  useEffect(() => {
    getOption();
  }, []);

  return (
    <div className={styles.detailChart}>
      <div className={styles.title}>近30天工作负荷</div>
      <div className={styles.echart}>
        <ReactEcharts
          option={getOption()}
          style={{
            height: '100%',
          }}
        />
      </div>
    </div>
  );
};

export default DetailChart;
