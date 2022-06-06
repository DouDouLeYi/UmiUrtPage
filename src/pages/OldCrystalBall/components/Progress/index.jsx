import React, { Component } from 'react';
import styles from './index.less';
import PropTypes from 'prop-types';

class Progress extends Component {
  _progresshandler() {
    let { img, nowdata, type } = this.props;
    let arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    let max = 0;
    if (type == 'electricCurrent') {
      max = 20;
    } else {
      max = 800;
    }

    let num = parseInt((nowdata / max) * 1000) / 100;
    if (num > max) {
      num = max;
    } else if (num == 0) {
      num = 0;
    } else if (0 < num < 1) {
      num = 1;
    }

    return arr.map((index) => {
      return (
        <div
          style={{ backgroundImage: index < num ? `url(${img[0]})` : `url(${img[1]})` }}
          key={index}
        />
      );
    });
  }

  render() {
    return <div className={styles.progress}>{this._progresshandler.call(this)}</div>;
  }
}
Progress.propTypes = {
  img: PropTypes.array,
  nowdata: PropTypes.node,
  type: PropTypes.string,
};
export default Progress;
