import { useSetState, useUpdateEffect } from 'ahooks';
import React, { useEffect } from 'react';
import styles from './index.less';
import SearchHeader from './SearchHeader';
import { getCalenderData, getTaskData } from './service';
import { HttpCode } from '#/utils/contacts';
import { Spin } from 'antd';
import TRDefault from '#/components/TRTheme/TRDefault';
import _ from 'lodash';
import message from '#/components/Message';
import moment from 'moment';
import LeftAreaComp from '@/pages/TaskCalendar/LeftAreaComp';
import RightAreaComp from '@/pages/TaskCalendar/RightAreaComp';
import { getHeaderSearchObj, OTHER_OBJ } from './SearchHeader/helper';
import useRem from '@/hooks/useRem';
import { connect } from 'umi';
import emitter from '#/utils/events';
interface IProps {
  menuCode: string;
}

const TaskCalendar: React.FunctionComponent<IProps> = (props) => {
  const { menuCode } = props;

  const [state, setState] = useSetState({
    initLoading: true,
    isLoading: false,
    errMes: '',
    taskList: [],
    taskTableList: {},
    initData: {},
    count: 0,
    filterObj: {
      startTime: moment().startOf('day'),
      endTime: moment().endOf('day'),
      dateType: 'month',
      regionList: [],
      farmList: [],
      userList: [],
      taskTypeList: [],
      taskStatusList: [],
    },
  });

  useEffect(() => {
    onInitFetchData();
  }, []);

  useRem(1920);

  async function onInitFetchData() {
    const allRes: any = await getCalenderData({ ...state.filterObj, menuCode });
    if (allRes?.statusCode === HttpCode.SUCCESS) {
      setState({
        errMes: '',
        ...allRes.data,
        initData: {
          ...allRes.data?.initData,
          ...OTHER_OBJ,
        },
        filterObj: {
          ...state.filterObj,
          ...getHeaderSearchObj(allRes?.data?.initData || {}),
        },
      });
    } else {
      setState({ initLoading: false, errMes: allRes?.message ?? '数据获取异常' });
    }
  }
  const onChangFilter = (obj) => {
    setState({
      filterObj: { ...state.filterObj, ...obj },
    });
  };

  useUpdateEffect(() => {
    if (state.initLoading) {
      setState({ initLoading: false });
      return;
    }
    onFetchData();
  }, [state.filterObj]);

  const onTaskCount = (value: number) => {
    setState({ count: value });
  };

  useEffect(() => {
    emitter.addListener('onTaskCount', onTaskCount);
    return () => {
      emitter.removeListener('onTaskCount', onTaskCount);
    };
  }, []);

  async function onFetchData() {
    setState({ isLoading: true });
    const res: any = await getTaskData(state.filterObj);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        isLoading: false,
        ...res.data,
      });
    } else {
      setState({
        isLoading: false,
        taskTableList: {},
      });
      message.error(res?.message || '数据获取异常');
    }
  }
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
          initData={state.initData}
        />
        <section className={styles.contentWrap}>
          <LeftAreaComp
            taskList={state.taskList ?? []}
            onSelectChange={onChangFilter}
            filterObj={state.filterObj}
            initData={state.initData}
          />
          <RightAreaComp
            taskTableList={state.taskTableList}
            filterObj={state.filterObj}
            callBackFresh={() => {
              onFetchData();
            }}
            count={state.count}
          />
        </section>
      </React.Fragment>
    );
  };

  return (
    <Spin spinning={state.isLoading}>
      <main className={styles.mainWrap}>{_renderComp()}</main>
    </Spin>
  );
};

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode,
}))(TaskCalendar);
