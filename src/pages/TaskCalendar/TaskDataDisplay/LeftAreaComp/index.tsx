import { Skeleton } from 'antd';
import React from 'react';
import { FullCalendar, TaskTypeTable } from './components';
import styles from './index.less';

interface Iprops {
  taskList: any[];
  onSelectChange: (value: any) => void;
  calendarObj: object;
}
const LeftAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const { taskList, onSelectChange, calendarObj } = props;
  const COMP_OBJ = {
    canlender: {
      rows: 16,
      comp: () => (
        <FullCalendar
          taskList={taskList}
          onSelectChange={onSelectChange}
          calendarObj={calendarObj}
        />
      ),
    },
    tasktype: {
      rows: 6,
      comp: () => <TaskTypeTable taskList={taskList} />,
    },
  };

  function _renderComp(flag: string) {
    return COMP_OBJ[flag].comp();
  }
  return (
    <section className={styles.leftwrap}>
      {_renderComp('canlender')}
      <section className={styles.tasktypewrap}>{_renderComp('tasktype')}</section>
    </section>
  );
};

export default LeftAreaComp;
