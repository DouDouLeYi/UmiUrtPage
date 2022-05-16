import React from 'react';
import styles from './index.less';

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

export default EnergyStorage;
