import type IStationObj from '@/pages/LoadSideEnergyCenter/type';
import _ from 'lodash';
import React, { useMemo } from 'react';
import { IMG_LIST } from './helper';
import styles from './index.less';

interface IAppProps {
  stationData: IStationObj[];
  menuCode?: string;
}

const SocialContribution: React.FunctionComponent<IAppProps> = (props) => {
  const { stationData, menuCode } = props;
  const socialContriObj = useMemo(() => {
    // 累计发电量
    const totalPower = _.divide(
      _.sumBy(stationData, (item) => item.deptPower),
      10000,
    );
    const carbonDioxideCers = totalPower * 6.101;
    const saveStandardCoal = totalPower * 4;
    const treePlantingAmount = totalPower * 0.87;
    const numberObj = {
      load_powergen: totalPower,
      load_carbonem: carbonDioxideCers,
      load_standardcoal: saveStandardCoal,
      load_treeplanting: treePlantingAmount,
    };
    Object.keys(numberObj).forEach((i) => (numberObj[i] = _.round(numberObj[i])));
    // 绿证页面 累计绿电量固定
    if (menuCode && menuCode === 'GreenCertifiCenter') {
      Object.assign(numberObj, {
        load_powergen: 222871,
      });
    }
    return numberObj;
  }, [stationData]);
  return (
    <section className={styles.socialContribution}>
      {IMG_LIST.map((item) => {
        return (
          <div data-tool-key={item.toolKey} key={item.toolKey}>
            <div className={styles.img}>
              <img src={item.imgSrc} />
            </div>
            <div className={styles.toolRight}>
              <div className={styles.toolUnit}>
                <span className={styles.toolValue}>{socialContriObj[item.toolKey]}</span>
                {item.unit}
              </div>
              <div className={styles.toolTitle}>
                {menuCode && menuCode === 'GreenCertifiCenter' && item.toolKey === 'load_powergen'
                  ? '累计绿电量'
                  : item.toolTitle}
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default SocialContribution;
