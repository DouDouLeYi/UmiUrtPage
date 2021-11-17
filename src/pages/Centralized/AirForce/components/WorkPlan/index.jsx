import React, { Component } from 'react';
import styles from './index.less';
import PropTypes from 'prop-types';

const PLAN_OBJ = {
  FALSE: '0',
  ONWAY: '1',
  SUCCESS: '2',
};

const PLAN_ENUM = {
  [PLAN_OBJ.FALSE]: styles.circle_unchose,
  [PLAN_OBJ.ONWAY]: styles.circle,
  [PLAN_OBJ.SUCCESS]: styles.circle_chose,
};

export default class WorkPlan extends Component {
  contentRender = () => {
    let { schedule = '', isWidth = false } = this.props;
    schedule = schedule.length ? schedule.split('') : [];
    return (
      <>
        {<div className={styles.line} />}
        {schedule.map((bal, index) => {
          return (
            <div
              key={index}
              className={PLAN_ENUM[bal]}
              style={{ width: isWidth ? '6px' : '8px', height: isWidth ? '6px' : '8px' }}
            />
          );
        })}
      </>
    );
  };

  render() {
    const { title = '' } = this.props;
    return (
      <div className={styles.allPlan}>
        <div className={styles.planLeft}>{this.contentRender()} </div>

        <div className={styles.planRight}>{title}</div>
      </div>
    );
  }
}

WorkPlan.propTypes = {
  schedule: PropTypes.string,
  title: PropTypes.string,
  isWidth: PropTypes.bool,
};
