import React from 'react';
import BaseComponent from '../BaseComponent';
import { getOption } from './helper';
import styles from './style.less';
import * as meter from 'echarts';

export default class WorkProgress extends BaseComponent {
  constructor(props) {
    super(props);
    this.planRef = React.createRef();
    this.noPlanRef = React.createRef();
  }
  componentDidMount() {
    const planProgress = meter.init(this.planRef.current);
    const noPlanProgress = meter.init(this.noPlanRef.current);
    planProgress.setOption(getOption(70, 170));
    noPlanProgress.setOption(getOption(84, 230));
  }

  deadLineRender = (title, num) => {
    return (
      <div>
        <font>{title}</font>
        <p>
          <span className={styles.noTime} />
          未超期{num}%
        </p>
      </div>
    );
  };
  render() {
    return (
      <div className={styles.work_wrap}>
        <div>
          <div className={styles.meter_wrap} ref={this.planRef} />
          <div className={styles.time_wrap}>
            {this.deadLineRender(120, 70)}
            {this.deadLineRender(50, 30)}
          </div>
        </div>
        <div>
          <div className={styles.meter_wrap} ref={this.noPlanRef} />
          <div className={styles.time_wrap}>
            {this.deadLineRender(200, 80)}
            {this.deadLineRender(30, 20)}
          </div>
        </div>
      </div>
    );
  }
}
