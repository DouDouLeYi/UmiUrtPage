import React from 'react';
import styles from './index.less';
import PropTypes from 'prop-types';

/**
 * @param {num} val 进度条数值
 * @param {string} size 尺寸 large为大尺寸 small为小尺寸
 */

export default function ScheduleStip({ val, size }) {
  const SCHEDULE_ENUM = {
    LARGE: 'large',
    SMALL: 'small',
    DIANLIU: 'current',
    DIANYA: 'voltage',
  };

  const CHEDULE_ENUM_OBJ = {
    [SCHEDULE_ENUM.LARGE]: styles.LargeSize,
    [SCHEDULE_ENUM.SMALL]: styles.SmallSize,
    [SCHEDULE_ENUM.DIANLIU]: styles.currentStyle,
    [SCHEDULE_ENUM.DIANYA]: styles.voltageStyle,
  };

  const contentRender = () => {
    let _arr = new Array(10).fill();
    _arr = _arr.map((bal, index) => {
      return (
        <div className={index + 1 <= val ? styles.greenBack : styles.greenBorder} key={index} />
      );
    });
    return _arr;
  };

  return <div className={CHEDULE_ENUM_OBJ[size]}>{val ? contentRender() : null}</div>;
}

ScheduleStip.propTypes = {
  val: PropTypes.node,
  size: PropTypes.string,
};
