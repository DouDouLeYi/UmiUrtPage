import React from 'react';
import styles from './index.less';
import { connect } from 'dva';

class EnergyStorage extends React.Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  async componentDidMount() {
    await this.onInit();
  }

  componentWillUnmount() {}

  render() {
    const {} = this.state;
    return <div className={styles.container} />;
  }
}

export default connect(({ centralizedControl }) => ({
  selectDeptObj: centralizedControl?.selectDeptObj || {},
}))(EnergyStorage);
