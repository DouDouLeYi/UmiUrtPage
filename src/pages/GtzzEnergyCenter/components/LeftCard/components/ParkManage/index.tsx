import type IStationObj from '@/pages/GtzzEnergyCenter/type';
import { Progress } from 'antd';
import React, { useMemo } from 'react';
import { BOTTOM_TOOL_LIST, TOP_TOOL_LIST } from './helper';
import styles from './index.less';

interface IAppProps {
  stationData: IStationObj[];
}

const ParkManage: React.FunctionComponent<IAppProps> = (props) => {
  const { stationData } = props;

  const assetOverviewObj = useMemo(() => {}, [stationData]);

  return (
    <div className={styles.parkManage}>
      <div className={styles.parkManage_top}>
        {TOP_TOOL_LIST.map((item) => {
          return (
            <div
              className={styles.parkManage_top_item}
              key={item.valueKey}
              data-key={item.valueKey}
            >
              <img src={item.imgSrc} />
              <div className={styles.parkManage_top_item_right}>
                <div className={styles.topValue}>
                  {assetOverviewObj?.[item.valueKey] || 0}
                  <span className={styles.unit}>{item.unit}</span>
                </div>
                <div className={styles.bottomDesc}>{item.name}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.parkManage_bottom}>
        <Progress
          type="circle"
          strokeColor={'#22B9FF'}
          percent={assetOverviewObj?.powerPercent || 0}
          trailColor="#014E68"
          strokeWidth={3}
          format={() => {
            return assetOverviewObj?.powerPercent >= 100
              ? `${100}%`
              : `${assetOverviewObj?.powerPercent || 0}%`;
          }}
        />
        <div className={styles.parkManage_bottom_right}>
          {BOTTOM_TOOL_LIST.map((item) => {
            return (
              <div className={styles.oneRow} data-key={item.valueKey} key={item.valueKey}>
                <div className={styles.oneRow_value}>
                  <span>{assetOverviewObj?.[item.valueKey] || 0}</span>
                  <span className={styles.oneRow_value_unit}>{item.unit}</span>
                </div>
                <div className={styles.oneRow_desc}>{item.name} </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ParkManage;
