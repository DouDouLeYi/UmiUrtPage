import { FilterSilder, useHeader } from './components';
import { pVStatisticsQuery } from '@/services/pVStatisticsQuery';
import { useEffect } from 'react';
import { HttpCode } from '#/utils/contacts';
import { useTRState } from '#/utils/trHooks';
import { ErrorRender, LoadingRender } from '#/base/TMainBasePage';
import moment from 'moment';
import DataStatistics from './DataStatistics';
import HistoricalData from './HistoricalData';
import cls from 'classnames';
import styles from './index.less';

function index(props: any) {
  const [state, setState] = useTRState({
    treeData: [],
    loading: false,
    errorMessage: '',
    filterObj: {
      totalObj: '集团',
      totalTimeType: 'totalTime',
      startTime: moment(),
      endTime: moment().add(1, 'hours'),
    },
  });
  const { fold, Header } = useHeader();

  const onFetch = async () => {
    setState({
      loading: true,
    });
    const ret = await pVStatisticsQuery(state.filterObj);
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        treeData: ret.dataList,
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message ?? '获取数据失败',
      });
    }
  };

  const onChangeFilter = (filterObj: any) => {
    setState({
      filterObj: {
        ...state.filterObj,
        ...filterObj,
      },
    });
  };

  const onSearch = () => {};

  useEffect(() => {
    onFetch();
  }, []);

  if (state.loading) return <LoadingRender />;

  if (state.errorMessage) return <ErrorRender message={state.errorMessage} />;

  return (
    <div className={styles.container}>
      <FilterSilder
        onSearch={onSearch}
        filterObj={state.filterObj}
        treeData={state.treeData}
        onChangeFilter={onChangeFilter}
        path={props.route?.path}
        fold={fold}
        Header={Header}
      />
      <div className={cls(styles.right, fold && styles.fold)}>
        {props.route?.path === '/pvStatisticsQuery/dataStatistics' && (
          <DataStatistics filterObj={state.filterObj} />
        )}
        {props.route?.path === '/pvStatisticsQuery/historicalData' && (
          <HistoricalData filterObj={state.filterObj} />
        )}
      </div>
    </div>
  );
}

export default index;
