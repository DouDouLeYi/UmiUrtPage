import React from 'react';
import styles from './index.less';
import { AntdBaseTable } from '@/base/TBaseTable';
import { TASK_TYPE_TABLE_COL } from './helper';
import _ from 'lodash';

interface Iprops {
  taskList: any[];
}
const TaskTypeTable = (props: Iprops) => {
  const { taskList } = props;

  const _dealTaskList = () => {
    // TODO 处理数据
    const _taskList = taskList.map((item) => {
      if (item?.dataList && item.dataList.length) {
        return item.dataList.map((a) => ({ ...a }));
      }
    });
    let mock: any = _.fill(new Array(10), {});
    mock = _.map(mock, (item) => {
      return {
        area: '负荷侧京津区域',
        fault: 100,
        defect: 30,
        ordinary: 78,
        inspection: 67,
      };
    });
    return mock;
  };

  const renderComp = () => {
    return (
      <AntdBaseTable
        primaryKey="id"
        className={['compact', 'dark', 'bordered'].join(' ')}
        defaultColumnWidth={100}
        columns={TASK_TYPE_TABLE_COL || []}
        dataSource={_dealTaskList() || []}
        pagination={false}
        useVirtual={true}
        style={{ height: '100%', overflow: 'auto' }}
        data-table-taskTable
      />
    );
  };
  return (
    <section className={styles.taskTypeWrap}>
      <p className={styles.title}>任务类型</p>
      <div className={styles.taskTypeTable}>{renderComp()}</div>
    </section>
  );
};

export default TaskTypeTable;
