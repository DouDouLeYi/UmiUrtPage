import { useSetState } from 'ahooks';
import React from 'react';
import { HEADER_LIST } from './helper';
import styles from './index.less';

interface IBiomassHeaderProps {}

const BiomassHeader: React.FunctionComponent<IBiomassHeaderProps> = (props) => {
  const [state, setState] = useSetState({
    headerData: {},
  });

  return (
    <header className={styles.biomassHeader}>
      {HEADER_LIST.map((item) => {
        return (
          <div className={styles.headerItem} key={item.valueKey}>
            <div className={styles.headerItem_top}>{item.name}</div>
            <div className={styles.headerItem_bottom}>
              {state.headerData[item.valueKey] ?? '0'}
              <div data-unit>{item.unit}</div>
            </div>
          </div>
        );
      })}
    </header>
  );
};

export default BiomassHeader;
