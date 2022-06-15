import React from 'react';
import { BUTTTON_LIST } from './helper';
import styles from './index.less';

interface IAppProps {
  filterObj: object;
  onChangeFilter: (value: any) => void;
  initData: object;
}

const SearchHeader: React.FunctionComponent<IAppProps> = (props) => {
  return (
    <header className={styles.headerCalendarWrap}>
      <div className={styles.header_left} />
      <div className={styles.header_right}>
        {BUTTTON_LIST.map((item) => {
          return (
            <div key={item.key} className={styles.header_buttons} data-button-key={item.key}>
              {item.title}
            </div>
          );
        })}
      </div>
    </header>
  );
};

export default SearchHeader;
