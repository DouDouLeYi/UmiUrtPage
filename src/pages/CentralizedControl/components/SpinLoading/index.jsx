import React from 'react';
import styles from './index.less';
import { Spin } from 'antd';

const SpinLoading = () => {
  return (
    <div className={styles.spinLoading}>
      <Spin />
    </div>
  );
};
export default SpinLoading;
