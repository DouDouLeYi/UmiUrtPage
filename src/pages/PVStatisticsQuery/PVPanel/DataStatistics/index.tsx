import { Button, Table, Typography } from 'antd';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useEffect, forwardRef, useImperativeHandle } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import styles from '../index.less';

const DataStatistics = forwardRef((props, ref) => {
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    dataList: [],
    errorMessage: '',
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

  const tableHeader = (
    <div className={styles.rightHeader}>
      <span className={styles.title}>数据列表</span>
      <Button
        type="link"
        className={styles.exportButton}
        icon={
          <img
            style={{ marginRight: 8, verticalAlign: 'baseline' }}
            src={exportIcon}
            width={12}
            height={12}
          />
        }
      >
        导出
      </Button>
    </div>
  );

  useImperativeHandle(
    ref,
    () => ({
      onFetch,
    }),
    [],
  );

  useEffect(() => {
    onFetch().finally(() => {
      setState({ loaded: true });
    });
  }, []);

  return (
    <>
      {tableHeader}
      <Table
        loading={!state.loaded && state.loading}
        className={styles.datatable}
        columns={columns}
        dataSource={state.dataList}
        pagination={{ pageSize: 11 }}
        scroll={{ x: 'max-content' }}
        summary={(pageData) => {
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
        }}
      />
    </>
  );
});

export default DataStatistics;
