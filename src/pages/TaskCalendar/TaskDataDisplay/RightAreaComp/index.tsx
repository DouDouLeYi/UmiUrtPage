import { Skeleton } from 'antd';
import React from 'react';
import styles from './index.less';

interface Iprops {
  filterObj: object;
}
const RightAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const { filterObj } = props;

  function _renderComp() {
    return '';
  }

  return <section className={styles.rightwrap}>{_renderComp()}</section>;
};

export default RightAreaComp;
