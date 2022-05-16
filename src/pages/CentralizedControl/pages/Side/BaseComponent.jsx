import React, { Component } from 'react';
import styles from './index.less';
// import hocModal from '@/components/ModalHoc';

export default class BaseComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isMap: false,
    };
  }

  render() {
    return <div className={styles.container}>1</div>;
  }
}
