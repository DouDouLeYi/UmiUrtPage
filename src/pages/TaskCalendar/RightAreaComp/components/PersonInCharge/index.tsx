import React from 'react';
import DetailChart from '../DetailChart';
import styles from '../../TaskCard/index.less';
const PersonInCharge: React.FC = () => {
  return (
    <>
      <div className={styles.fuzeren_fuhe}>近30天工作负荷</div>
      <DetailChart />
    </>
  );
};

export default PersonInCharge;
