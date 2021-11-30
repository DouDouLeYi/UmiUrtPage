import React from 'react';
import { Tabs } from 'antd';
import OperatingIndexTwo from './OperatingIndexTwo';
import PowerCurveTwo from './PowerCurveTwo';
import ItemInformationTwo from './ItemInformationTwo';
import { WIDGET_ENUM } from '@/pages/EnergyScreenMonitoring/Side/helper';
import PropTypes from 'prop-types';
import styles from './style.less';
import { intervalUpdata } from '@/services';
const { TabPane } = Tabs;

export default function SidebarSecondLevel(props) {
  const { type } = props;

  const DATA_LIST = [
    {
      name: '运行指标',
      key: WIDGET_ENUM.WIDGET_DEPT_OPERATION_INDEX,
      Comp: OperatingIndexTwo,
    },
    {
      name: '充放电功率',
      key: WIDGET_ENUM.WIDGET_POWER_CURVE,
      Comp: PowerCurveTwo,
    },
    {
      name: '项目信息',
      key: WIDGET_ENUM.WIDGET_ITEM_INFORMATION,
      Comp: ItemInformationTwo,
    },
  ];
  setInterval(async () => {
    await intervalUpdata();
  }, 1000 * 60 * 2);

  return (
    <div className={styles.second_level}>
      <Tabs type="card" defaultActiveKey={type} tabBarStyle={{ width: '50%' }}>
        {DATA_LIST.map(val => {
          const ItemComponent = val?.Comp;
          return (
            <TabPane
              tab={val.name}
              key={val.key}
              style={{ width: val.key === WIDGET_ENUM.WIDGET_POWER_CURVE ? '80%' : '50%' }}
              className={styles.tabPane_wrap}
            >
              <ItemComponent />
            </TabPane>
          );
        })}
      </Tabs>
    </div>
  );
}

SidebarSecondLevel.propTypes = {
  type: PropTypes.string,
};
