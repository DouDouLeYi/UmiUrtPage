import React from 'react';
import styles from './index.less';
import LeftAreaComp from './LeftAreaComp';
import RightAreaComp from './RightAreaComp';

interface IAppProps {
  filterObj: object;
  taskList: any[];
  tableData: any[];
}

const TaskDataDisplay: React.FunctionComponent<IAppProps> = (props) => {
  const { filterObj } = props;
  return (
    <section className={styles.contenwrap}>
      <LeftAreaComp />
      <RightAreaComp filterObj={filterObj} />
    </section>
  );
};

export default TaskDataDisplay;
