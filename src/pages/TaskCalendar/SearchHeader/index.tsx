import { Skeleton } from 'antd';
import React from 'react';
import styles from './index.less';

interface IAppProps {
  initLoding: boolean;
  filterObj: object;
  initData: object;
}

const SearchHeader: React.FunctionComponent<IAppProps> = (props) => {
  const { initLoding } = props;

  function _renderComp() {
    if (initLoding) {
      return <Skeleton active paragraph={{ rows: 1 }} />;
    }
  }
  return <header className={styles.headerwrap}>{_renderComp()}</header>;
};

export default SearchHeader;
