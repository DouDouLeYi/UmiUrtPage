import { useSetState, useUpdateEffect } from 'ahooks';
import React, { useEffect } from 'react';
import styles from './index.less';
import SearchHeader from './SearchHeader';
import { getCalenderData, getTaskData } from './service';
import TaskDataDisplay from './TaskDataDisplay';
import { HttpCode } from '#/utils/contacts';
import { Spin } from 'antd';
import TRDefault from '#/components/TRTheme/TRDefault';
import _ from 'lodash';
import message from '#/components/Message';
import moment from 'moment';

const TaskCalendar: React.FunctionComponent = () => {
  const [state, setState] = useSetState({
    initLoading: true,
    isLoading: false,
    errMes: '',
    taskList: [],
    tableData: [],
    initData: {},
    filterObj: { startTime: moment().startOf('day'), endTime: moment().endOf('day') },
    calendarObj: {},
  });
  const [calendarObj, setCalendarObj] = useSetState({
    selectedValue: new Date(),
    dateType: 'month',
    yearValue: new Date().getFullYear(),
    monthValue: new Date().getMonth() + 1,
    dayValue: new Date().getDate(),
    selectFlag: true,
  });
  useEffect(() => {
    onInitFetchData();
  }, []);

  async function onInitFetchData() {
    const allRes: any = await getCalenderData(onHandleFilter());
    if (allRes?.statusCode === HttpCode.SUCCESS) {
      setState({
        initLoading: false,
        errMes: '',
        ...allRes.data,
      });
    } else {
      setState({ initLoading: false, errMes: allRes?.message ?? '数据获取异常' });
    }
  }
  const onChangFilter = (obj) => {
    setState({
      filterObj: obj,
    });
  };

  useUpdateEffect(() => {
    if (state.initLoading) return;
    onFetchData();
  }, [state.filterObj, calendarObj]);

  const onHandleFilter = () => {
    const params = { ...state.filterObj, ...calendarObj };
    params.startTime = params.startTime.valueOf();
    params.endTime = params.endTime.valueOf();
    return params;
  };
  async function onFetchData() {
    setState({ isLoading: true });
    const res: any = await getTaskData(onHandleFilter());
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        isLoading: false,
        ...res.data,
      });
    } else {
      setState({
        isLoading: false,
      });
      message.error(res?.message || '数据获取异常');
    }
  }

  const _onSelectChange = (value: object) => {
    setCalendarObj({ ...value });
  };

  const _renderComp = () => {
    if (state.initLoading) {
      return <Spin spinning />;
    }
    if (state.errMes.length) {
      return <TRDefault message={state.errMes} />;
    }

    if (_.isEmpty(state.initData) && !state.initLoading) {
      return <TRDefault message={'暂无数据'} />;
    }
    return (
      <React.Fragment>
        <SearchHeader
          filterObj={state.filterObj}
          onChangeFilter={onChangFilter}
          initData={state.taskList}
        />
        <TaskDataDisplay
          filterObj={state.filterObj}
          taskList={state.taskList ?? []}
          tableData={state.tableData ?? []}
          onSelectChange={_onSelectChange}
          calendarObj={calendarObj}
        />
      </React.Fragment>
    );
  };

  return (
    <Spin spinning={state.isLoading}>
      <main className={styles.mainWrap}>{_renderComp()}</main>
    </Spin>
  );
};

export default TaskCalendar;
