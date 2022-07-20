import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useTRState } from '#/utils/trHooks';
import ReactEcharts from 'echarts-for-react';
import Placeholder from './Placeholder';
import styles from './index.less';
import { useSize } from 'ahooks';
import { getOptions } from './helper';
import { Progress } from 'antd';

const Chart = forwardRef((props, ref) => {
  const { filterObj = {}, dataList = [] } = props;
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
      setLoading,
    };
  });

  useEffect(() => {
    if (!dataList?.length) return;
    setState({
      dataList,
    });
  }, [dataList]);

  const setLoading = async (bool, msg = '') => {
    setState({
      loading: bool,
      errorMessage: msg,
    });
  };

  const option = getOptions(state?.dataList, filterObj);

  return (
    <div className={styles.chart} ref={chartContainer}>
      {state.loading ? (
        <div className={styles.loadingcon}>
          <Progress
            type="circle"
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
            percent={90}
          />
        </div>
      ) : state?.dataList?.length ? (
        <ReactEcharts
          style={{ height: size?.height }}
          className={styles.reactEcharts}
          option={option}
        />
      ) : (
        <Placeholder />
      )}
    </div>
  );
});
export default Chart;
