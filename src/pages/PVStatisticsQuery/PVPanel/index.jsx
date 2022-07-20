import React, { forwardRef, useImperativeHandle } from 'react';
import cls from 'classnames';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useTRState } from '#/utils/trHooks';
import { Button } from 'antd';
import Table from './Table';
import Chart from './Chart';
import { getDataStatisticsColumns, getHistoricalDataColumns } from './helper';
import Tabs from '../components/Tabs';
import styles from './index.less';

const PVPanel = forwardRef((props, ref) => {
  const { menuCode, unfold, options } = props;
  const ListRef = React.useRef(null);
  const EchartsRef = React.useRef(null);
  const [state, setState] = useTRState({
    currentTab: options?.[0],
    list: [],
  });

  const setDataList = (list = []) => {
    setState({
      list,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      EchartsRef,
      ListRef,
      setDataList,
    };
  });

  const getComponent = () => {
    if (state.currentTab?.value === 'list') {
      return (
        <Table
          {...props}
          key="list"
          ref={ListRef}
          dataList={state.list}
          columns={
            menuCode === 'PVDataStatisticsQuery'
              ? getDataStatisticsColumns()
              : getHistoricalDataColumns()
          }
          summary={menuCode === 'PVDataStatisticsQuery'}
        />
      );
    } else if (state.currentTab?.value === 'curve') {
      return <Chart key="curve" {...props} dataList={state.list} ref={EchartsRef} />;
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
    if (options?.length > 1) {
      return (
        <div className={styles.rightHeader}>
          <Tabs
            options={options}
            style={{ width: 315 }}
            currentTab={state.currentTab}
            onChange={onChange}
          />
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
});

export default PVPanel;
