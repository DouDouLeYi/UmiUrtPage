import { useEffect } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import ReactEcharts from 'echarts-for-react';
import Placeholder from './Placeholder';
import styles from './index.less';

export default function Chart({ menuCode, startQueryLoading, endQueryLoading, filterObj }) {
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    dataList: [],
    errorMessage: '',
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

  const getOptions = () => {
    return {
      xAxis: {
        type: 'category',
        data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        axisLabel: {
          show: true,
          rotate: -40,
          color: 'rgba(255,255,255,.5)',
          fontSize: 10,
        },
      },
      tooltip: {
        show: true,
        backgroundColor: 'rgba(0,0,0,.7)',
        borderWidth: 0,
        trigger: 'axis',
        textStyle: { color: 'rgba(255,255,255,.7)' },
        axisPointer: {
          lineStyle: {
            type: 'solid',
          },
        },
      },
      legend: {
        data: [
          {
            name: '充电',
          },
          {
            name: '放电',
          },
        ],
        textStyle: { color: 'rgba(255,255,255,.7)', fontSize: 10 },
        itemHeight: 8,
        itemWidth: 16,
        left: 0,
      },
      yAxis: {
        type: 'value',
        position: 'right',
        splitLine: {
          show: false,
        },
        boundaryGap: false,
        axisLabel: { color: 'rgba(255,255,255,.5)', fontSize: 10 },
      },
      dataZoom: [
        {
          type: 'slider',
          xAxisIndex: 0,
          filterMode: 'none',
        },
        {
          type: 'slider',
          yAxisIndex: 0,
          filterMode: 'none',
        },
        {
          type: 'inside',
          xAxisIndex: 0,
          filterMode: 'none',
        },
        {
          type: 'inside',
          yAxisIndex: 0,
          filterMode: 'none',
        },
      ],
      series: [
        {
          data: [150, 230, 224, 218, 135, 147, 260],
          type: 'line',
          smooth: true,
          itemStyle: { color: '#5B8A95' },
          lineStyle: {
            color: '#5B8A95',
          },
          stack: 'a',
          symbol: 'circle',
          areaStyle: {
            color: 'rgba(91,138,149,.5)',
          },
        },
      ],
    };
  };

  useEffect(() => {
    onFetch().finally(() => {
      setState({ loaded: true });
    });
  }, []);

  useEffect(() => {
    onFetch();
  }, [filterObj]);

  if (isEmptyData()) return <Placeholder />;

  return (
    <div className={styles.chart}>
      <ReactEcharts style={{ height: 800 }} className={styles.reactEcharts} option={getOptions()} />
    </div>
  );
}
