import React, { useMemo } from 'react';
import styles from './index.less';
import { Progress } from 'antd';
import { BOTTOM_TOOL_LIST, RIGHT_TOOL_LIST } from './helper';
import type IStationObj from '@/pages/LoadSideEnergyCenter/type';
import _ from 'lodash';
import { getRoundDecimal } from '../../../helper';

interface IAppProps {
  stationData: IStationObj[];
  currentType: string;
}

const AssetOverview: React.FunctionComponent<IAppProps> = (props) => {
  const { stationData, currentType } = props;
  const assetOverviewObj = useMemo(() => {
    // 圆圈百分比 当前时刻实际功率/（风机和光伏的装机容量）
    let powerPercent: number = 0;
    //风机和光伏的装机容量
    const allCapacity = _.sumBy(stationData, (item) => item.capacity * 10000) / 10000;
    if (allCapacity > 0) {
      powerPercent =
        (_.divide(
          _.sumBy(stationData, (item) => item.power),
          1000,
        ) /
          allCapacity) *
        100;
      powerPercent = _.isInteger(powerPercent) ? powerPercent : _.round(powerPercent);
    }
    // 当前功率=风机的实时功率和光伏的实时功率总和
    const currentPower = _.sumBy(stationData, (item) => item.power);
    // 当日发电量
    const currentDayPower = _.sumBy(stationData, (item) => item.deptPowerDay);
    // 当月发电量
    const currentMonthPower = _.sumBy(stationData, (item) => item.deptPowerMonth);
    // 当年发电量
    const currentYearPower = _.sumBy(stationData, (item) => item.deptPowerYear);
    // 累计发电量
    const totalPower = _.sumBy(stationData, (item) => item.deptPower);
    const rObj = {
      currentPower: _.divide(currentPower, 1000),
      totalCapacity: allCapacity,
    };
    Object.keys(rObj).forEach((i) => (rObj[i] = getRoundDecimal(rObj[i])));
    if (currentType === '储能') {
      return {
        totalCapacity: allCapacity,
        currentPower: 0,
        powerPercent: 0,
        currentDay: 0,
        currentMonth: 0,
        currentYear: 0,
        total: 0,
      };
    }
    return {
      ...rObj,
      powerPercent,
      currentDay: _.round(_.divide(currentDayPower, 10000)),
      currentMonth: _.round(_.divide(currentMonthPower, 10000)),
      currentYear: _.round(_.divide(currentYearPower, 10000)),
      total: _.round(_.divide(totalPower, 10000)),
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
            <div className={styles.powerGeneration_inner_word}>
              <span style={{ fontSize: '18px', color: 'white' }}>发电量</span>
              <span className={styles.unit}>万kWh</span>
            </div>
            {BOTTOM_TOOL_LIST.map((item) => {
              return (
                <div className={styles.oneRow} data-key={item.toolKey} key={item.toolKey}>
                  <div className={styles.oneCol} data-key-left>
                    <span className={styles.oneCol_label}>{item.bottomTitle[0]}</span>
                    <span className={styles.oneCol_value}>
                      {assetOverviewObj[item.bottomKey[0]]}
                    </span>
                  </div>
                  <div className={styles.oneCol}>
                    <span className={styles.oneCol_label}>{item.bottomTitle[1]}</span>
                    <span className={styles.oneCol_value}>
                      {assetOverviewObj[item.bottomKey[1]]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AssetOverview;
