import { Skeleton } from 'antd';
import React from 'react';
import { FullCalendar, TaskTypeTable } from './components';
import styles from './index.less';

interface Iprops {}
const LeftAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const COMP_OBJ = {
    canlender: {
      rows: 16,
      comp: () => <FullCalendar />,
    },
    tasktype: {
      rows: 6,
      comp: () => <TaskTypeTable />,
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
