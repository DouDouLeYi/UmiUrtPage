import React, { useState } from 'react';
import ReactEcharts from 'echarts-for-react';
import { getOption, TYPES } from './helper';
import styles from './index.less';
import _ from 'lodash';

interface detailChartType {
  echartData: Record<string, any[]>;
  formatterType: string;
  showPerson?: boolean;
}
const DetailChart: React.FC<detailChartType> = ({
  echartData,
  formatterType,
  showPerson = true,
}) => {
  const [currentData, setCurrentData] = useState(echartData);
  const [isShowOne, setIsShowOne] = useState<boolean>(false);

  const renderOneType = (type: string) => {
    if (_.isEmpty(currentData)) {
      return;
    }
    setIsShowOne(!isShowOne);
    setCurrentData({
      type: echartData[type],
    });
  };
  const renderFooter = () => {
    return Object.values(TYPES).map((item) => (
      <div key={item.name} className={styles.echart_legend_one}>
        <div
          onClick={() => renderOneType(item.key)}
          style={{ width: '15px', height: '8px', borderRadius: '2px', backgroundColor: item.color }}
        />
        <div style={{ marginLeft: '5px' }}>
          <span>{item.name}</span>
          <span style={{ marginLeft: '3px' }}>:</span>
          <span style={{ marginLeft: '5px' }}>{(echartData[item.key] ?? []).length ?? 0}</span>
        </div>
      </div>
    ));
  };
  return (
    <>
      <div className={styles.echart}>
        <ReactEcharts
          option={getOption(isShowOne ? currentData : echartData, formatterType, showPerson)}
          style={{
            height: '100%',
          }}
        />
      </div>
      <div className={styles.echart_legend}>{renderFooter()}</div>
    </>
  );
};

export default DetailChart;
