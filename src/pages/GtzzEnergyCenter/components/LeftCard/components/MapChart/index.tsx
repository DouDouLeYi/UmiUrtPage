import React, { useRef } from 'react';
import styles from './index.less';
import TRChart from '#/components/TRTheme/TRChart';
import { useDeepCompareEffect } from 'ahooks';
import { Mapping_OBj, OPTION_CONF, TOOL_LIST } from './helper';
import type { TMapObj } from '@/pages/GtzzEnergyCenter/type';
import _ from 'lodash';

interface IMapChartProps {
  activeTab: string;
  chartMap: TMapObj['chartMap'];
  lineData: TMapObj['lineData'];
}

const Dept_Map = {
  fan: ['Dept_theory_P_5m', 'Dept_P_5m', 'Dept_wind_speed_5m'],
  pv: ['Dept_P_5m', 'Dept_Radiation_5m'],
  cn: [],
};

const MapChart: React.FunctionComponent<IMapChartProps> = (props) => {
  const { activeTab, chartMap, lineData } = props;
  const chartRef = useRef(null);

  useDeepCompareEffect(() => {
    if (chartRef?.current) {
      const option = _.cloneDeep(OPTION_CONF[activeTab]);
      Dept_Map[activeTab].forEach((item, index) => {
        option.series[index].data = _.tail(chartMap[Mapping_OBj[activeTab]]?.[item] || []);
      });
      chartRef.current && chartRef.current.chartIns.setOption(option, true);
      chartRef.current && chartRef.current.chartIns.resize();
    }
  }, [activeTab, chartMap]);

  return (
    <div className={styles.mapChart}>
      <div className={styles.mapChart_top}>
        {TOOL_LIST[activeTab].map((item: any) => {
          return (
            <div
              className={styles.showItem}
              key={item.valueKey}
              data-itemkey={item.valueKey}
              data-isrow={item.isRow || false}
            >
              <div className={styles.showItem__desc}>{item.name}</div>
              <div className={styles.showItem__vu}>
                <span className={styles.showItem__value}>
                  {item.render
                    ? item.render(lineData[activeTab])
                    : lineData[activeTab]?.[item.valueKey] ?? 0}
                </span>
                <span className={styles.showItem__unit}>{item.unit}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.mapChart_bottom}>
        <TRChart ref={chartRef} />
      </div>
    </div>
  );
};

export default MapChart;
