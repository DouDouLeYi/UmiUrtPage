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
    type: options?.[0]?.value,
  });

  const getComponent = () => {
    if (state.type === 'list') {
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
    } else if (state.type === 'quxian') {
      return <Chart {...props} />;
    }
    return null;
  };

  const onChange = (type) => {
    setState({ type });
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

  return (
    <div className={cls(styles.container, unfold ? styles.unfold : styles.fold)}>
      <Header />
      {getComponent()}
    </div>
  );
};

export default PVPanel;
