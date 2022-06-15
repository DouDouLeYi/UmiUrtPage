import React from 'react';
import styles from './index.less';

interface IAppProps {
  filterObj: object;
  onChangeFilter: (value: any) => void;
  initData: object;
}

const SearchHeader: React.FunctionComponent<IAppProps> = (props) => {
  return <header className={styles.headerWrap} />;
};

export default SearchHeader;
