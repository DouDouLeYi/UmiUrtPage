import React, { useMemo } from 'react';
import styles from './index.less';
import { Progress } from 'antd';
import { BOTTOM_TOOL_LIST, RIGHT_TOOL_LIST } from './helper';
import type IStationObj from '@/pages/LoadSideEnergyCenter/type';
interface IAppProps {
  stationData: IStationObj[];
  currentType: string;
}

const AssetOverview: React.FunctionComponent<IAppProps> = (props) => {
  const { stationData } = props;
  const assetOverviewObj = useMemo(() => {
    // 圆圈百分比 当前时刻实际功率/（风机和光伏的装机容量）
    return {
      powerPercent: 45.82,
      allProductPower: 4999120.303,
      greenPower: 2228709.05,
      greenPercent: '45.82%',
      supplyNumber: 212,
    };
  }, [stationData]);

  return (
    <section className={styles.assetOverview}>
      <div className={styles.center_content}>
        <div className={styles.left}>
          <Progress
            type="circle"
            strokeColor={'#22B9FF'}
            percent={assetOverviewObj.powerPercent}
            trailColor="#014E68"
            strokeWidth={3}
            format={() => {
              return assetOverviewObj.powerPercent >= 100
                ? `${100}%`
                : `${assetOverviewObj.powerPercent}%`;
            }}
          />
          <div className={styles.center_content_word}>
            {RIGHT_TOOL_LIST.map((item) => {
              return (
                <div className={styles.oneRow} data-key={item.toolKey} key={item.toolKey}>
                  <div className={styles.oneRow_label}>
                    <span>{item.name}</span>
                    <span className={styles.title_spacing}>{item.unit}</span>
                  </div>
                  <div className={styles.title_value}>{assetOverviewObj[item.toolKey]}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div className={styles.powerGeneration}>
          <div className={styles.powerGeneration_inner}>
            <div className={styles.powerGeneration_inner_word}>2021-2022年度</div>
            <div className={styles.powerGeneration_inner_bottom}>
              {BOTTOM_TOOL_LIST.map((item) => {
                return (
                  <div className={styles.bottomItem} key={item.toolKey}>
                    <span className={styles.bottomItem_title}>{item.bottomTitle}</span>
                    <span className={styles.bottomItem_value}>
                      {assetOverviewObj[item.toolKey] ?? 0}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AssetOverview;
