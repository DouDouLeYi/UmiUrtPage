import { useEffect, useMemo } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import styles from './index.less';

export default function useChart({ menuCode }) {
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
    const ret = await getTableData({ menuCode, ...params });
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

  useEffect(() => {
    onFetch().finally(() => {
      setState({ loaded: true });
    });
  }, []);

  const UseChart = () => <>UseChart</>;

  return {
    UseChart,
    onFetch,
  };
}
