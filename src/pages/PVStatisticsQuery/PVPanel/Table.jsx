import { Table, Typography } from 'antd';
import { useEffect } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import Placeholder from './Placeholder';
import styles from './index.less';

export default function (props) {
  const { columns, summary, menuCode, startQueryLoading, endQueryLoading, filterObj } = props;

  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    dataList: [],
    errorMessage: '',
    pagination: { pageSize: 12 },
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
        pagination: {
          total: ret.total,
          current: ret.current,
          pageSize: ret.size,
        },
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message || '获取数据失败',
      });
    }
  };

  const onChange = async (page, pageSize) => {
    await onFetch({ current: page, pageSize });
    setState({
      pagination: { ...state.pagination, current: page, pageSize },
    });
  };

  const isEmptyData = () => {
    return !state.loading && state.dataList.length === 0;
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
    <Table
      {...props}
      // loading={/* !state.loaded &&  */ state.loading}
      className={styles.datatable}
      columns={columns}
      dataSource={state.dataList}
      pagination={{ ...state.pagination, onChange }}
      scroll={{ x: 'max-content' }}
      summary={
        summary &&
        ((pageData) => {
          let totalBorrow = 0;
          let totalRepayment = 0;

          pageData.forEach(({ borrow, repayment }) => {
            totalBorrow += borrow;
            totalRepayment += repayment;
          });

          return (
            <>
              <Table.Summary.Row className={styles.summaryRow}>
                <Table.Summary.Cell index={0}>合计</Table.Summary.Cell>
                <Table.Summary.Cell index={1}>
                  <Typography.Text>集团 (1)</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2}>
                  <Typography.Text>区域 (1)</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3}>
                  <Typography.Text>电场 (1)</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={4}>
                  <Typography.Text>馈线 (1)</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={5}>
                  <Typography.Text>设备 (1)</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={6}>
                  <Typography.Text>型号 (1)</Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={7}>
                  <Typography.Text>2020.11.10 00:00:00 - 2020.11.10 10:00:00 </Typography.Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={8}>
                  <Typography.Text>平均值 (5.3)</Typography.Text>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </>
          );
        })
      }
    />
  );
}
