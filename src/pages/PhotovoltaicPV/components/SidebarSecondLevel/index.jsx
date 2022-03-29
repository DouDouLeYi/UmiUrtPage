import React from 'react';
import { Tabs } from 'antd';
import OperatingIndexTwo from './OperatingIndexTwo';
import PowerCurveTwo from './PowerCurveTwo';
import WorkProgressTwo from './WorkProgressTwo';
import { WIDGET_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import PropTypes from 'prop-types';
import styles from './style.less';
const { TabPane } = Tabs;

export default function SidebarSecondLevel(props) {
  const { type } = props;

  const DATA_LIST = [
    {
      name: '运行指标',
      key: WIDGET_ENUM.WIDGET_OPER_MESG,
      Comp: OperatingIndexTwo,
    },
    {
      name: '功率曲线',
      key: WIDGET_ENUM.WIDGET_LOAD_FORE,
      Comp: PowerCurveTwo,
    },
    {
      name: '工作进度',
      key: WIDGET_ENUM.WIDGET_WORK_PROGRESS,
      Comp: WorkProgressTwo,
    },
  ];

  return (
    <div className={styles.second_level}>
      <Tabs
        type="card"
        defaultActiveKey={type}
        destroyInactiveTabPane={true}
        tabBarStyle={{ width: '60%' }}
      >
        {DATA_LIST.map((val) => {
          const ItemComponent = val?.Comp;
          return (
            <TabPane
              tab={val.name}
              key={val.key}
              style={{ width: val.key === WIDGET_ENUM.WIDGET_LOAD_FORE ? '85%' : '100%' }}
              className={styles.tabPane_wrap}
            >
              <ItemComponent {...props} />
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
