import React from 'react';
import styles from './style.less';
import TRTabsBaseComponent from './TRTabsBaseComponent';

class CenterMonitor extends TRTabsBaseComponent {
  constructor(props) {
    super(props);
    this.state = {};
  }

  render() {
    return <div className={styles.staticonContainer}>1</div>;
  }
}

export default CenterMonitor;
