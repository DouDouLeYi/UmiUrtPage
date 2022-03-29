import React, { Component } from 'react';
import styles from './index.less';
import { VOLTAGE_NUM, VOLTAGE_COLOR } from '../../helper.js';
class Voltage_legend extends Component {
  render() {
    return (
      <div className={styles.Electricity_legend}>
        <div className={styles.legend_name}>电压图例</div>
        <div className={styles.legend_body}>
          {VOLTAGE_COLOR.map((item) => {
            return <div style={{ background: `rgb(${item})` }} key={item} />;
          })}
        </div>
        <div className={styles.legend_border}>
          {VOLTAGE_COLOR.map((item) => {
            return <div key={item} />;
          })}
        </div>
        <div className={styles.legend_num}>
          {VOLTAGE_NUM.map((item) => {
            return <div key={item}>{item}</div>;
          })}
        </div>
      </div>
    );
  }
}

export default Voltage_legend;
