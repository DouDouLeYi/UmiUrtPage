import React from 'react';
import LiquidChart from '../LiquidChart';
import TopologyPage from './TopologyPage.jsx';
import styles from './index.less';

interface ITopologyCompProps {
  chartData: object;
}

const TopologyComp: React.FunctionComponent<ITopologyCompProps> = (props) => {
  const { chartData } = props;
  return (
    <div className={styles.topologyComp}>
      <TopologyPage />
      <LiquidChart chartData={chartData} />
    </div>
  );
};

export default TopologyComp;
