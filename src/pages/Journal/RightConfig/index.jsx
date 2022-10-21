import DataSource from '@/pages/Journal/RightConfig/dataSource';
import Event from '@/pages/Journal/RightConfig/event';
import { Tabs } from 'antd';
import React from 'react';
import styles from './index.less';
const { TabPane } = Tabs;

export default function RightConfig({ configData = {}, changeConfig }) {
  return (
    <div className={styles.rightConfig}>
      <Tabs defaultActiveKey="dataSource" onChange={(a) => {}}>
        <TabPane tab="数据" key="dataSource">
          <DataSource {...configData} changeConfig={changeConfig} />
        </TabPane>
        <TabPane tab="事件" key="event">
          <Event />
        </TabPane>
      </Tabs>
    </div>
  );
}
