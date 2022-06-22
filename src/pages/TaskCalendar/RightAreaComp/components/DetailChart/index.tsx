import React from 'react';
import ReactEcharts from 'echarts-for-react';
import type { echartsDataType } from '../../TaskCard/helper';
import { getOption, getdemoOption } from './helper';
import styles from './index.less';

interface detailChartType {
  echartData: Record<string, echartsDataType>;
}
const DetailChart: React.FC<detailChartType> = ({ echartData }) => {
  return (
    <div className={styles.echart}>
      <ReactEcharts
        // option={getOption(echartData)}
        option={getdemoOption()}
        style={{
          height: '100%',
        }}
      />
    </div>
  );
};

export default DetailChart;
