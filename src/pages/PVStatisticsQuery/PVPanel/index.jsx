import React, { useEffect } from 'react';
import cls from 'classnames';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useTRState } from '#/utils/trHooks';
import { Button } from 'antd';
import useTable from './useTable';
import useChart from './useChart';
import { useDataStatisticsColumns, useHistoricalDataColumns } from './helper';
import Placeholder from './Placeholder';
import styles from './index.less';

const PVPanel = ({ menuCode, unfold, filterObj, options, startQueryLoading, endQueryLoading }) => {
  const [state, setState] = useTRState({
    type: 'quxian',
  });
  const dataStatisticsColumns = useDataStatisticsColumns();
  const historicalDataColumns = useHistoricalDataColumns();
  const { UseTable, onFetch: onFetchTable, isEmptyData: isEmptyDataTable } = useTable({ menuCode });
  const { UseChart, onFetch: onFetchChart, isEmptyData: isEmptyDataChart } = useChart({ menuCode });
  const mapping = {
    PVDataStatisticsQuery: <UseTable columns={dataStatisticsColumns} summary />,
    PVHistoricalDataQuery:
      state.type === 'list' ? <UseTable columns={historicalDataColumns} /> : <UseChart />,
  };

  const onChange = (type) => {
    setState({ type });
  };

  const onSearch = async (params) => {
    startQueryLoading?.();
    if (menuCode === 'PVDataStatisticsQuery') {
      await onFetchTable(params);
    } else {
      if (state.type === 'list') {
        await onFetchTable(params);
      } else {
        await onFetchChart(params);
      }
    }
    endQueryLoading?.();
  };

  const ExportButton = () => (
    <Button
      type="link"
      className={styles.exportButton}
      icon={
        <img
          style={{ marginRight: 8, verticalAlign: 'baseline' }}
          src={exportIcon}
          width={12}
          height={12}
        />
      }
    >
      导出
    </Button>
  );

  const Header = () => {
    if (options.length > 1) {
      return (
        <div className={styles.rightHeader}>
          <span className={styles.tabs}>
            {options.map((item) => {
              return (
                <div
                  key={item.value}
                  className={cls({
                    [styles.tabItem]: true,
                    [styles.checked]: item.value === state.type,
                  })}
                  onClick={() => onChange(item.value)}
                >
                  {item.label}
                </div>
              );
            })}
          </span>
          <ExportButton />
        </div>
      );
    }
    return (
      <div className={styles.rightHeader}>
        <span className={styles.title}>数据列表</span>
        <ExportButton />
      </div>
    );
  };

  const isEmptyData = () => {
    if (state.type === 'list') return isEmptyDataTable();
    return isEmptyDataChart();
  };

  useEffect(() => {
    onSearch();
  }, [filterObj]);

  return (
    <div className={cls(styles.container, unfold ? styles.unfold : styles.fold)}>
      <Header />
      {isEmptyData() ? <Placeholder /> : mapping[menuCode]}
    </div>
  );
};

export default PVPanel;
