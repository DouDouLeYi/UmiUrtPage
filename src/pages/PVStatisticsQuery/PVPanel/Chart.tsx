import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import ReactEcharts from 'echarts-for-react';
import Placeholder from './Placeholder';
import styles from './index.less';
import { useSize } from 'ahooks';
import { getOptions } from './helper';

const Chart = forwardRef(({ menuCode, startQueryLoading, endQueryLoading, filterObj }, ref) => {
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    dataList: [],
    errorMessage: '',
  });
  const chartContainer = useRef(null);
  const size = useSize(chartContainer.current);

  useImperativeHandle(ref, () => {
    return {
      onFetch,
    };
  });

  const onFetch = async (params = {}) => {
    setState({
      loading: true,
    });
    startQueryLoading?.();
    const ret = await getTableData({ menuCode, ...params });
    endQueryLoading?.();
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        dataList: ret.dataList,
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message || '获取数据失败',
      });
    }
  };

  const isEmptyData = () => {
    return !state.loading && state.dataList.length === 0;
  };

  // TODO
  // useEffect(() => {
  //   onFetch().finally(() => {
  //     setState({ loaded: true });
  //   });
  // }, []);

  // useEffect(() => {
  //   onFetch();
  // }, [filterObj]);

  if (isEmptyData()) return <Placeholder />;

  const option = getOptions(size?.height);

  return (
    <div className={styles.chart} ref={chartContainer}>
      <ReactEcharts
        style={{ height: size?.height }}
        className={styles.reactEcharts}
        option={option}
      />
    </div>
  );
});
export default Chart;
