import React, { useMemo } from 'react';
import { SHOW_TITLE_LIST } from './helper';
import { OnHistory } from '#/utils/interactive';
import styles from './index.less';

interface ILiquidChartProps {
  chartData: object;
}

const LiquidChart: React.FunctionComponent<ILiquidChartProps> = (props) => {
  const { chartData = {} } = props;
  const topPercent = useMemo(() => {
    // eslint-disable-next-line prefer-const
    let { maxInventory, threshold, inventory } = chartData;
    if (inventory < 0) {
      inventory = 0;
    }
    return {
      warnTop: `${(threshold / maxInventory) * 100}%`,
      currentTop: `-${(inventory / maxInventory) * 100}%`,
      showWarn: inventory < threshold,
    };
  }, [chartData]);

  const _handleTurnPage = () => {
    OnHistory({
      path: '/inventoryManage',
      openType: 0,
    });
  };

  return (
    <div className={styles.liquidChart}>
      <div
        className={styles.liquidChart_outter}
        style={
          topPercent.showWarn
            ? { background: 'linear-gradient(180deg, rgba(253, 79, 67, 0) 0%, #FD4F43 100%)' }
            : {}
        }
      >
        <div className={styles.liquidChart_inner} style={{ top: topPercent.currentTop }} />
        <div className={styles.warnLine} style={{ bottom: topPercent.warnTop }} />
        <div className={styles.liquidChart_text}>
          <div className={styles.textTop}>当前稻壳库存量</div>
          <div className={styles.textBottom}>
            {chartData.inventory ?? '0'}
            <span>吨</span>
          </div>
        </div>
      </div>
      <div
        className={styles.liquidChart_warn}
        style={{ display: topPercent.showWarn ? '' : 'none' }}
      >
        低于安全库存请尽快补充！
      </div>
      <footer className={styles.liquidChart_footer}>
        {SHOW_TITLE_LIST.map((item) => {
          return (
            <div key={item.valueKey} className={styles.footerItem}>
              <div className={styles.footerItem_top}>{item.name}</div>
              <div className={styles.footerItem_bottom} data-key={item.valueKey}>
                {chartData[item.valueKey] ?? '0'} <span style={{ fontSize: '12px' }}>吨</span>
              </div>
            </div>
          );
        })}
      </footer>
      <button onClick={_handleTurnPage}>查看库存详情</button>
    </div>
  );
};

export default LiquidChart;
