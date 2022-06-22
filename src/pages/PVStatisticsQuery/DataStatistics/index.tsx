import { Button, Table } from 'antd';
import Index from '../index';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import styles from './index.less';
import { useEffect } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';

function index() {
  const [state, setState] = useTRState({
    loading: false,
    dataList: [],
    errorMessage: '',
  });

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '年龄',
      dataIndex: 'age',
      key: 'age',
    },
    {
      title: '住址',
      dataIndex: 'address',
      key: 'address',
    },
  ];

  const onFetch = async () => {
    setState({
      loading: true,
    });
    const ret = await getTableData();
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
    <div className={styles.tableHeader}>
      <span className={styles.title}>数据列表</span>
      <Button
        type="link"
        className={styles.exportButton}
        icon={<img style={{ marginRight: 8 }} src={exportIcon} width={12} height={12} />}
      >
        导出
      </Button>
    </div>
  );

  useEffect(() => {
    // onFetch()
  }, []);

  return (
    <Index>
      <Table
        // size='small'
        loading={state.loading}
        className={styles.datatable}
        title={() => tableHeader}
        columns={columns}
        dataSource={state.dataSource}
      />
    </Index>
  );
}

export default index;
