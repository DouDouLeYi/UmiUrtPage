import { useSetState } from 'ahooks';
import React, { useEffect } from 'react';
import styles from './index.less';
import SearchHeader from './SearchHeader';
import { getTableData, getTaskList } from './service';
import TaskDataDispaly from './TaskDataDispaly';
import { HttpCode } from '#/utils/contacts';

const TaskCalendar: React.FunctionComponent = () => {
  const [state, setState] = useSetState({
    initLoding: true,
    isLoading: false,
    errMes: '',
    tableLoading: false,
    errTableMes: '',
  });
  useEffect(() => {
    onInitConfig();
    return () => {};
  }, []);

  // 查询头部数据
  async function onInitConfig() {
    setState({ initLoding: true });
    const res: any = await getTaskList();
    if (res && res.statusCode === HttpCode.SUCCESS) {
      if (res?.data && res.data.length) {
        setState({
          initLoding: false,
        });
        onFetchData();
      }
    } else {
      setState({
        initLoding: false,
        errMes: res.message || '初始化数据异常',
      });
    }
  }

  // 日历数据 任务类型  任务列表
  async function onFetchData() {
    setState({ isLoading: true });
    const res: any = await getTaskList();
    if (res && res.statusCode === HttpCode.SUCCESS) {
      if (res?.data && res.data.length) {
        setState({
          isLoading: false,
        });
        getTaskTableList();
      }
    } else {
      setState({
        isLoading: false,
        errMes: res.message || '数据获取异常',
      });
    }
  }

  async function getTaskTableList() {
    setState({ tableLoading: true });
    const res: any = await getTableData();
    if (res && res.statusCode === HttpCode.SUCCESS) {
      if (res?.data && res.data.length) {
        setState({
          tableLoading: false,
        });
      }
    } else {
      setState({
        tableLoading: false,
        errTableMes: res.message || '数据获取异常',
      });
    }
  }

  return (
    <main className={styles.mainwrap}>
      <SearchHeader initLoding={state.initLoding} />
      <TaskDataDispaly
        isLoading={state.isLoading}
        tableLoading={state.tableLoading}
        initLoding={state.initLoding}
      />
    </main>
  );
};

export default TaskCalendar;
