import React, { useEffect, useMemo } from 'react';
import styles from './index.less';
import { AntdBaseTable } from '@/base/TBaseTable';
import { TASK_TYPE_TABLE_COL, getTaskListByFilter, distinctArr } from './helper';
import _ from 'lodash';
import TRDefault from '#/components/TRTheme/TRDefault';
import emitter from '#/utils/events';
interface Iprops {
  taskList: any[]; // 任务list
  filterObj: any[]; // 选中的筛选条件
  areaData: any[]; // 初始化区域数据
}
const TaskTypeTable = (props: Iprops) => {
  const { taskList, filterObj, areaData } = props;

  const taskListByFilter = useMemo(() => {
    return getTaskListByFilter(filterObj, taskList);
  }, [taskList]);

  const _dealTaskObj = useMemo(() => {
    let _taskList = [];
    const filterTaskList = taskListByFilter;
    // 总数据集合
    _.forEach(filterTaskList, (item) => {
      // @ts-ignore
      if (item?.data && item.data.length) {
        // @ts-ignore
        _taskList = _.concat(_taskList, item.data);
      }
    });
    // 数据去重 同一任务横跨多天
    _taskList = distinctArr(_taskList, 'taskId');
    // 以区域为key的数据集合
    const _areaData = _.groupBy(_taskList, 'area');
    const _tableData = [];
    filterObj.regionList.forEach((areaItem) => {
      const _faultData = _.groupBy(_areaData[areaItem], 'type');
      const obj = { area: _.keyBy(areaData, 'regionId')?.[areaItem]?.regionName };
      filterObj.taskTypeList.forEach((type) => {
        obj[type] = _faultData[type]?.length || 0;
      });
      _tableData.push(obj);
    });
    const filterData = _tableData.filter((item) => {
      return (
        (item.FH_QX_TASK ?? 0 !== 0) ||
        (item.FH_GZ_TASK ?? 0 !== 0) ||
        (item.FH_PT_TASK ?? 0 !== 0) ||
        (item.FH_XJ_TASK ?? 0 !== 0)
      );
    });
    const colNumList = filterObj.taskTypeList.map(() => []);
    const countAllList = [];
    if (filterData.length) {
      filterData.forEach((i) => {
        const rowNumberList = [];
        filterObj.taskTypeList.forEach((t, tIndex) => {
          rowNumberList.push(i[t]);
          colNumList[tIndex].push(i[t]);
        });
        i.countAll = _.sum(rowNumberList);
        countAllList.push(i.countAll);
      });
      const finalCountAllObj = {
        area: '合计',
        countAll: _.sumBy(countAllList),
      };
      filterObj.taskTypeList.forEach((t, tIndex) => {
        finalCountAllObj[t] = _.sumBy(colNumList[tIndex]);
      });
      emitter.emit('onTaskCount', finalCountAllObj.countAll);
      return { tableData: [...filterData, finalCountAllObj], countAll: finalCountAllObj.countAll };
    }
    return { tableData: [], countAll: 0 };
  }, [taskList]);

  const renderComp = () => {
    if (_.isEmpty(taskListByFilter)) {
      return <TRDefault message="暂无数据" type="sm" />;
    }
    return (
      <AntdBaseTable
        primaryKey="id"
        className={['compact', 'dark', 'bordered'].join(' ')}
        defaultColumnWidth={50}
        columns={TASK_TYPE_TABLE_COL(filterObj.taskTypeList) || []}
        dataSource={_dealTaskObj.tableData || []}
        useVirtual={true}
        data-table-taskTable
      />
    );
  };
  return (
    <section className={styles.taskTypeWrap}>
      <p className={styles.title}>任务类型</p>
      <div
        className={`${styles.taskTypeTable} ${
          _.isEmpty(taskListByFilter) ? styles.taskTypeTable__noBored : ''
        }`}
      >
        {renderComp()}
      </div>
    </section>
  );
};

export default TaskTypeTable;
