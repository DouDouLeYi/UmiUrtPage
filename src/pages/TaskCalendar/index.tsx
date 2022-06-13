import { useSetState } from 'ahooks';
import React, { useEffect } from 'react';
import styles from './index.less';
import SearchHeader from './SearchHeader';
import { getAll, getTableData, getTaskList } from './service';
import TaskDataDispaly from './TaskDataDispaly';
import { HttpCode } from '#/utils/contacts';
import { Spin } from 'antd';
import TRDefault from '#/components/TRTheme/TRDefault';
import _ from 'lodash';

const TaskCalendar: React.FunctionComponent = () => {
  const [state, setState] = useSetState({
    initLoding: true,
    isLoading: false,
    errMes: '',
    tableLoading: false,
    errTableMes: '',
    taskList: [],
    tableData: [],
    initData: {},
    filterObj: {},
  });
  useEffect(() => {
    initGetAll();
    return () => {};
  }, []);

  async function initGetAll() {
    setState({ initLoding: true });
    const allRes: any = await getAll();
    if (allRes?.statusCode === HttpCode.SUCCESS) {
      setState({
        initLoding: false,
        initData: allRes?.data?.initData ?? {},
        taskList: allRes?.data?.taskList ?? [],
        tableData: allRes?.data?.tableData ?? [],
      });
    } else {
      setState({ initLoding: false, errMes: allRes.message });
    }
  }

  // 日历数据 任务类型  任务列表
  async function onFetchData() {
    setState({ isLoading: true });
    const res: any = await getTaskList();
    if (res?.statusCode === HttpCode.SUCCESS) {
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
    if (res?.statusCode === HttpCode.SUCCESS) {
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

  const _renderComp = () => {
    if (state.initLoding) {
      return <Spin spinning={state.initLoding} />;
    }
    if (state.errMes.length) {
      return <TRDefault message={state.errMes} />;
    }

    if (_.isEmpty(state.initData)) {
      return <TRDefault message={'暂无数据'} />;
    }
    return (
      <>
        <SearchHeader
          initLoding={state.initLoding}
          filterObj={state.filterObj}
          initData={state.taskList}
        />
        <TaskDataDispaly
          isLoading={state.isLoading}
          tableLoading={state.tableLoading}
          initLoding={state.initLoding}
          filterObj={state.filterObj}
          taskList={state.taskList}
          tableData={state.tableData}
        />
      </>
    );
  };

  return <main className={styles.mainwrap}>{_renderComp()}</main>;
};

export default TaskCalendar;
