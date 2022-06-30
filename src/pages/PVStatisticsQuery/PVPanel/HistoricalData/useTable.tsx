import { Table } from 'antd';
import { useEffect } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import styles from './index.less';

export default function useTable() {
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    dataList: [],
    errorMessage: '',
    type: 'list',
  });
  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      width: 80,
    },
    {
      title: '集团名称',
      dataIndex: 'age1',
      key: 'age1',
      width: 120,
    },
    {
      title: '区域名称',
      dataIndex: 'address2',
      key: 'address2',
      width: 120,
    },
    {
      title: '电场名称',
      dataIndex: 'address3',
      key: 'address3',
      width: 120,
    },
    {
      title: '馈线名称',
      dataIndex: 'address4',
      key: 'address4',
      width: 120,
    },
    {
      title: '设备名称',
      dataIndex: 'address5',
      key: 'address5',
      width: 120,
    },
    {
      title: '型号名称',
      dataIndex: 'address6',
      key: 'address6',
      width: 120,
    },
    {
      title: '统计时间',
      dataIndex: 'address7',
      key: 'address7',
      width: 340,
    },
    {
      title: '风机-风速(m/s)',
      dataIndex: 'address8',
      key: 'address8',
      width: 130,
    },
  ];

  const onFetch = async (params = {}) => {
    setState({
      loading: true,
    });
    const ret = await getTableData(params);
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        dataList: ret.dataList,
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message ?? '获取数据失败',
      });
    }
  };

  useEffect(() => {
    onFetch().finally(() => {
      setState({ loaded: true });
    });
  }, []);

  const UseTable = () => (
    <Table
      loading={!state.loaded && state.loading}
      className={styles.datatable}
      columns={columns}
      dataSource={state.dataList}
      pagination={{ pageSize: 12 }}
      scroll={{ x: 'max-content' }}
    />
  );

  return {
    UseTable,
    onFetch,
  };
}
