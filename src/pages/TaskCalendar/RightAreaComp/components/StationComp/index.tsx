import React from 'react';
import DetailChart from '../DetailChart';
import styles from '../../TaskCard/index.less';
const StationComp: React.FC = () => {
  return (
    <>
      <div className={styles.weather}>
        <div className={styles.region}>北京</div>
      </div>
      <DetailChart />
    </>
  );
};

export default StationComp;
