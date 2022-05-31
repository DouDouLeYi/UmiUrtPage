import React, { Component } from 'react';
import styles from './index.less';
import { ELECTRICITY_NUM, ELECTRICITY_COLOR } from '../../helper.js';
class Electricity_legend extends Component {
  render() {
    return (
      <div className={styles.Electricity_legend}>
        <div className={styles.legend_name}>电流图例</div>
        <div className={styles.legend_body}>
          {ELECTRICITY_COLOR.map((item) => {
            return <div style={{ background: `rgb(${item})` }} key={item} />;
          })}
        </div>
        <div className={styles.legend_border}>
          {ELECTRICITY_COLOR.map((item) => {
            return <div key={item} />;
          })}
        </div>
        <div className={styles.legend_num}>
          {ELECTRICITY_NUM.map((item) => {
            return <div key={item}>{item}</div>;
          })}
        </div>
      </div>
    );
  }
}

export default Electricity_legend;
