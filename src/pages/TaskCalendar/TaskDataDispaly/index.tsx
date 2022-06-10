import React from 'react';
import styles from './index.less';
import LeftAreaComp from './LeftAreaComp';
import RightAreaComp from './RightAreaComp';

interface IAppProps {
  isLoading: boolean;
  tableLoading: boolean;
  initLoding: boolean;
}

const TaskDataDispaly: React.FunctionComponent<IAppProps> = (props) => {
  const { isLoading, tableLoading, initLoding } = props;
  return (
    <section className={styles.contenwrap}>
      <LeftAreaComp isLoading={isLoading} initLoding={initLoding} />
      <RightAreaComp tableLoading={tableLoading} isLoading={isLoading} initLoding={initLoding} />
    </section>
  );
};

export default TaskDataDispaly;
