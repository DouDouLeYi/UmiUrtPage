import React from 'react';
import styles from './index.less';
import LeftAreaComp from './LeftAreaComp';
import RightAreaComp from './RightAreaComp';

interface IAppProps {
  filterObj: object;
  taskList: any[];
  tableData: any[];
  onSelectChange: (value: any) => void;
  calendarObj: object;
}

const TaskDataDisplay: React.FunctionComponent<IAppProps> = (props) => {
  const { filterObj, taskList, onSelectChange, calendarObj } = props;
  return (
    <section className={styles.contenwrap}>
      <LeftAreaComp taskList={taskList} onSelectChange={onSelectChange} />
      <RightAreaComp filterObj={filterObj} calendarObj={calendarObj} />
    </section>
  );
};

export default TaskDataDisplay;
