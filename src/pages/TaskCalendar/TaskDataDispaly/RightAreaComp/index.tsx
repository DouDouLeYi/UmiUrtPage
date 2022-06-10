import { Skeleton } from 'antd';
import React from 'react';
import styles from './index.less';

interface Iprops {
  isLoading: boolean;
  tableLoading: boolean;
  initLoding: boolean;
}
const RightAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const { tableLoading, isLoading, initLoding } = props;

  function _renderComp() {
    if (tableLoading || isLoading || initLoding) {
      return <Skeleton active paragraph={{ rows: 24 }} />;
    }
  }

  return <section className={styles.rightwrap}>{_renderComp()}</section>;
};

export default RightAreaComp;
