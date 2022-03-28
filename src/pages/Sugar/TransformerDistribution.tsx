import { Input, Button, Table } from 'antd';
import { useState, useEffect, Fragment } from 'react';
import { listDept } from '@/services/sugar';
import styles from './index.less';
import { HttpCode } from '#/utils/contacts';
import addComponent from './components/AddComponent';
import { useSetState, useUpdateEffect, useMount } from 'ahooks';
import { history } from 'umi';

const TransformerDistribution = () => {
  const [dataSource, setDataSource] = useState([]);
  const [search, setSearch] = useState('');
  const [tableLoading, setTableLoading] = useState(false);
  const [state, setState] = useSetState({
    currentPage: 1,
    size: 10,
    total: 0,
  });

  useMount(() => {
    feachData();
  });

  // useUpdateEffect(() => {
  //   feachData(1);
  // }, [search]);

  const feachData = async (currentPage?: number, pageSize?: number) => {
    setTableLoading(true);
    const params = {
      currentPage: currentPage ? currentPage : state.currentPage,
      size: pageSize ? pageSize : state.size,
      search: '',
    };
    const res = await listDept(params);
    setTableLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setDataSource(res.data || []);
      setState({
        currentPage: res.current,
        size: res.size,
        total: res.total,
      });
    }
  };

  const onSearch = () => {
    feachData(1);
  };

  const handleData = async ({
    action,
    deptNum,
    id,
  }: {
    action?: string;
    deptNum?: string;
    id?: number;
  }) => {
    history.push(`/powerDistributionConfig/${action === 'edit' ? 'draw' : 'preview'}`, {
      deptNum,
      action,
      id,
    });
  };

  const handleDescription = async ({
    action,
    details = {},
  }: {
    action?: string;
    details?: object;
  }) => {
    const res = await addComponent.show({ action, details });
    if ((res as any).index === 1) {
      feachData();
    }
  };

  const columns = () => [
    {
      title: '创建人',
      dataIndex: 'createBy',
      key: 'createBy',
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '场站编码',
      dataIndex: 'deptNum',
      key: 'deptNum',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '编辑',
      render: (row: any) => (
        <Fragment>
          <Button
            type="link"
            onClick={() => handleData({ action: 'preview', deptNum: row.deptNum, id: row.id })}
          >
            详情
          </Button>
          <Button type="link" onClick={() => handleDescription({ action: 'edit', details: row })}>
            编辑
          </Button>
        </Fragment>
      ),
    },
  ];

  const onChange = (currentPage: number, size: number) => {
    setState({ ...state, ...{ currentPage, size } });
    feachData(currentPage, size);
  };

  return (
    <div className={styles.base}>
      <h1 className={styles.title}>变配电配置</h1>
      <div className={styles.header}>
        <Input.Search
          onChange={(e) => setSearch(e.target.value)}
          value={search}
          onSearch={onSearch}
          style={{ width: 300 }}
        />
        <Button type="primary" onClick={() => handleDescription({ action: 'add' })}>
          新建
        </Button>
      </div>
      <Table
        rowKey={'id'}
        size="small"
        bordered={true}
        loading={tableLoading}
        columns={columns()}
        dataSource={dataSource}
        pagination={{
          total: state.total,
          current: state.currentPage,
          pageSize: state.size,
          showSizeChanger: true,
          showQuickJumper: true,
          onChange: onChange,
        }}
      />
    </div>
  );
};

export default TransformerDistribution;
