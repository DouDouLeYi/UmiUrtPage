import { Skeleton } from 'antd';
import React from 'react';
import { FullCalendar, TaskTypeTable } from './components';
import styles from './index.less';

interface Iprops {
  taskList: any[];
  onSelectChange: (value: any) => void;
  filterObj: object;
}
const LeftAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const { taskList, onSelectChange, filterObj } = props;
  const COMP_OBJ = {
    calender: {
      rows: 16,
      comp: () => (
        <FullCalendar taskList={taskList} onSelectChange={onSelectChange} filterObj={filterObj} />
      ),
    },
    taskType: {
      rows: 6,
      comp: () => <TaskTypeTable taskList={taskList} />,
    },
  };

  function _renderComp(flag: string) {
    return COMP_OBJ[flag].comp();
  }
  return (
    <section className={styles.leftWrap}>
      {_renderComp('calender')}
      <section className={styles.taskTypeWrap}>{_renderComp('taskType')}</section>
    </section>
  );
};

export default LeftAreaComp;
