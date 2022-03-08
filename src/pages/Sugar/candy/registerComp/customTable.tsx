import React from 'react';
import { Row, Col } from 'antd';
import styles from './index.less';
interface ICustomData {
  text?: string | number;
  span?: string | number;
}

interface ICustomTable {
  data?: ICustomData[][];
}

export default function CustomTable(props: ICustomTable) {
  return (
    <div className={styles.customTable}>
      {props.data?.map((rowItem, index) => {
        return (
          <Row key={index} className={styles.customTable_row}>
            {rowItem.map((colItem, ind) => {
              return (
                <Col key={ind} span={colItem.span} className={styles.customTable_col}>
                  {colItem.text}
                </Col>
              );
            })}
          </Row>
        );
      })}
    </div>
  );
}
