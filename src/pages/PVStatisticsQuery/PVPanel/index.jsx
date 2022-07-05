import React from 'react';
import cls from 'classnames';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useTRState } from '#/utils/trHooks';
import { Button } from 'antd';
import Table from './Table';
import Chart from './Chart';
import { getDataStatisticsColumns, getHistoricalDataColumns } from './helper';
import styles from './index.less';

const PVPanel = (props) => {
  const { menuCode, unfold, options } = props;
  const [state, setState] = useTRState({
    currentTab: options?.[0],
  });

  const getComponent = () => {
    if (state.currentTab.value === 'list') {
      return (
        <Table
          {...props}
          columns={
            menuCode === 'PVDataStatisticsQuery'
              ? getDataStatisticsColumns()
              : getHistoricalDataColumns()
          }
          summary={menuCode === 'PVDataStatisticsQuery'}
        />
      );
    } else if (state.currentTab.value === 'curve') {
      return <Chart {...props} />;
    }
    return null;
  };

  const onChange = (item) => {
    setState({ currentTab: item });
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
                    [styles.checked]: item.value === state?.currentTab?.value,
                  })}
                  onClick={() => onChange(item)}
                >
                  {item.label}
                </div>
              );
            })}
          </span>
          {state?.currentTab?.isExport ? <ExportButton /> : null}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={cls(styles.container, unfold ? styles.unfold : styles.fold)}>
      <Header />
      {getComponent()}
    </div>
  );
};

export default PVPanel;
