import type IStationObj from '@/pages/LoadSideEnergyCenter/type';
import { Progress } from 'antd';
import _ from 'lodash';
import React, { useMemo } from 'react';
import { getRoundDecimal } from '../../../helper';
import {
  RIGHT_TOOL_LIST,
  STATION_STATUS,
  getDepStust,
  SCREENRIGHT_TOOL_LIST,
  SCREEN_STATION_STATUS,
} from './helper';
import styles from './index.less';

interface IAppProps {
  stationData: IStationObj[];
  currentType: string;
  menuCode: string;
  originStationData: IStationObj[];
}

const AssetCount: React.FunctionComponent<IAppProps> = (props) => {
  const { stationData, currentType, originStationData, menuCode } = props;

  const assetOverviewObj = useMemo(() => {
    // 圆圈百分比 当前时刻实际功率/（风机和光伏的装机容量）
    let powerPercent: number = 0;
    const isScreen = ['EnergyStorageScreenMonitor'].includes(menuCode);
    //风机和光伏的装机容量
    let allCapacity = _.sumBy(stationData, (item) => item.capacity * 10000) / 10000,
      allRealTimePower = _.sumBy(stationData, (item) => item.power);
    if (isScreen) {
      allCapacity = _.sumBy(stationData, (item) => item.installedPower);
      allRealTimePower = _.sumBy(stationData, (item) => Math.abs(item.realTimePower));
    }

    if (allCapacity > 0) {
      powerPercent =
        ((isScreen ? allRealTimePower : _.divide(allRealTimePower, 1000)) / allCapacity) * 100;
      powerPercent = _.isInteger(powerPercent) ? powerPercent : _.round(powerPercent, 2);
    }
    // 当前功率=风机的实时功率和光伏的实时功率总和
    const currentPower = _.sumBy(stationData, (item) =>
      ['EnergyStorageScreenMonitor'].includes(menuCode) ? item.realTimePower : item.power,
    );
    const rObj = {
      currentPower: _.divide(currentPower, 1000),
      totalCapacity: allCapacity,
      totalRealTimePower: allRealTimePower,
      ...getDepStust(stationData, menuCode),
    };
    Object.keys(rObj).forEach((i) => (rObj[i] = getRoundDecimal(rObj[i])));
    if (!currentType) {
      Object.assign(rObj, {
        ...getDepStust(stationData, menuCode),
      });
    }
    if (currentType === '储能') {
      Object.assign(rObj, {
        currentPower: 0,
        powerPercent: 0,
      });
      return rObj;
    }
    return {
      ...rObj,
      powerPercent: _.round(powerPercent),
    };
  }, [stationData]);

  return (
    <div className={styles.assetCount}>
      <div className={styles.assetCount_top}>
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
          {(['EnergyStorageScreenMonitor'].includes(menuCode)
            ? SCREENRIGHT_TOOL_LIST
            : RIGHT_TOOL_LIST
          ).map((item) => {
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
      <div className={styles.assetCount_bottom}>
        <div className={styles.assetCount_bottom_inner}>
          <div className={styles.count_left}>
            {(['EnergyStorageScreenMonitor'].includes(menuCode)
              ? SCREEN_STATION_STATUS
              : STATION_STATUS
            ).map((item) => {
              return (
                <div
                  className={styles.count_left_line}
                  key={item.valueKey}
                  data-key={item.valueKey}
                >
                  <div
                    className={styles.count_left_line_circle}
                    style={{ background: item.bgColor }}
                  />
                  <div className={styles.count_left_line_word}>{item.name}</div>
                  <div className={styles.count_left_line_number}>
                    {assetOverviewObj[item.valueKey] || 0}
                    <span className={styles.unit}>{item.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className={styles.count_right}>
            <p className={styles.station}>场站</p>
            <span className={styles.count_all}>
              {!currentType ? originStationData?.length : stationData?.length || 0}
              <span className={styles.unit}>个</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetCount;
