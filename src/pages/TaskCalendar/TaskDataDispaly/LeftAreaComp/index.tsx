import { Skeleton } from 'antd';
import React from 'react';
import { FullCalendar, TaskTypeTable } from './components';
import styles from './index.less';

interface Iprops {
  isLoading: boolean;
  initLoding: boolean;
}
const LeftAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const { isLoading, initLoding } = props;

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
    if (isLoading || initLoding) {
      return <Skeleton active paragraph={{ rows: COMP_OBJ[flag].rows }} />;
    }
    return COMP_OBJ[flag].comp();
  }
  return (
    <section className={styles.leftwrap}>
      <section className={styles.calendarwrap}>{_renderComp('canlender')}</section>
      <section className={styles.tasktypewrap}>{_renderComp('tasktype')}</section>
    </section>
  );
};

export default LeftAreaComp;
