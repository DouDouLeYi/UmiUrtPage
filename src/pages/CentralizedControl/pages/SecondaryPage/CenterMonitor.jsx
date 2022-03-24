import React from 'react';
import styles from './style.less';
import TRTabsBaseComponent from './TRTabsBaseComponent';

class CenterMonitor extends TRTabsBaseComponent {
  constructor(props) {
    super(props);
    this.state.a = 1;
  }

  render() {
    return <div className={styles.staticonContainer}>{this.renderTabs()}</div>;
  }
}

export default CenterMonitor;
