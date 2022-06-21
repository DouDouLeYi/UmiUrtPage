import { Skeleton } from 'antd';
import React from 'react';
import { FullCalendar, TaskTypeTable } from './components';
import styles from './index.less';

interface Iprops {
  taskList: any[];
  onSelectChange: (value: any) => void;
  filterObj: object;
  initData: object;
}
const LeftAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const { taskList, onSelectChange, filterObj, initData } = props;
  const COMP_OBJ = {
    calender: {
      rows: 16,
      comp: () => (
        // @ts-ignore
        <FullCalendar taskList={taskList} onSelectChange={onSelectChange} filterObj={filterObj} />
      ),
    },
    taskType: {
      rows: 6,
      comp: () => (
        <TaskTypeTable taskList={taskList} filterObj={filterObj} areaData={initData.regionList} />
      ),
    },
  };

  function _renderComp(flag: string) {
    return COMP_OBJ[flag].comp();
  }
  return (
    <section className={styles.leftWrap}>
      {_renderComp('calender')}
      {_renderComp('taskType')}
    </section>
  );
};

export default LeftAreaComp;
