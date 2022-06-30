import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import DataStatistics from './DataStatistics';
import HistoricalData from './HistoricalData';
import cls from 'classnames';
import styles from './index.less';

const PVPanel = forwardRef(({ menuCode, unfold }, ref) => {
  const pVDataStatisticsQuery = useRef(null);
  const pVHistoricalDataQuery = useRef(null);
  const staticState = useMemo(
    () => ({
      PVDataStatisticsQuery: <DataStatistics ref={pVDataStatisticsQuery} />,
      PVHistoricalDataQuery: <HistoricalData ref={pVHistoricalDataQuery} />,
    }),
    [menuCode],
  );

  useImperativeHandle(
    ref,
    () => ({
      onSearch: async (params) => {
        if (menuCode === 'PVDataStatisticsQuery') {
          await pVDataStatisticsQuery.current?.onFetch(params);
        } else {
          await pVHistoricalDataQuery.current?.onFetch(params);
        }
      },
    }),
    [],
  );

  return (
    <div className={cls(styles.container, unfold ? styles.unfold : styles.fold)}>
      {staticState[menuCode]}
    </div>
  );
});

export default PVPanel;
