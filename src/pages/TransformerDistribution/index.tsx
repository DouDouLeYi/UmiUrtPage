import { Input, Button, Table, Tooltip } from 'antd';
import { useState, useEffect, Fragment } from 'react';
import { listDept, queryDeptDataPower } from '@/services/sugar.js';
import { useStaticState } from '#/utils/trHooks';
import styles from './index.less';
import { HttpCode } from '#/utils/contacts.js';
import addComponent from './components/AddComponent';
import { history } from 'umi';
import SugarHoc from '@/pages/Sugar/SugarHoc';
import classnames from 'classnames';

const TransformerDistribution = () => {
  const staticState = useStaticState({
    stationList: [],
    stationObj: {},
  });
  const [dataSource, setDataSource] = useState([]);
  const [search, setSearch] = useState('');
  const [tableLoading, setTableLoading] = useState(false);
  const [state, setState] = useState({
    currentPage: 1,
    size: 15,
    total: 0,
  });

  useEffect(() => {
    feachData();
  }, []);

  const feachData = async (currentPage?: number, pageSize?: number, keys?: string) => {
    setTableLoading(true);
    const params = {
      currentPage: currentPage ? currentPage : state.currentPage,
      size: pageSize ? pageSize : state.size,
      deptNum: keys ?? search,
    };
    const [res, res1] = await Promise.all([listDept(params), queryDeptDataPower()]);
    setTableLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      staticState.stationList = res1?.dataList ?? [];
      const obj = {};
      staticState.stationList.forEach((m) => {
        if (m.deptNum) {
          obj[m.deptNum] = { ...m };
        }
      });
      staticState.stationObj = obj;
      setDataSource(res.data || []);
      setState({
        currentPage: res.current,
        size: res.size,
        total: res.total,
      });
    }
  };

  const onSearch = (value) => {
    feachData(1, undefined, value);
  };

  const handleData = async ({
    action,
    deptNum,
    deptName,
    id,
  }: {
    action?: string;
    deptNum?: string;
    deptName?: string;
    id?: number;
  }) => {
    history.push(`/candy/preview`, {
      deptNum,
      deptName,
      isLoading: true,
      id,
    });
  };

  const handleDescription = async ({
    action,
    details = {},
    add,
  }: {
    action?: string;
    details?: any;
    add?: boolean;
  }) => {
    const res = await addComponent.show({
      action,
      dataList: staticState.stationList,
      details: { ...details, deptName: staticState.stationObj[details.deptNum]?.deptName ?? '' },
      add,
    });
    if ((res as any).index === 1) {
      feachData();
    }
  };

  const columns = () => [
    {
      title: '场站编码',
      dataIndex: 'deptNum',
      key: 'deptNum',
    },
    {
      title: '场站名称',
      dataIndex: 'deptName',
      key: 'deptName',
      ellipsis: {
        showTitle: false,
      },
      render: (value: {} | null | undefined, row) => {
        const tStr = staticState.stationObj[row.deptNum]?.deptName;
        return (
          <Tooltip
            placement="topLeft"
            title={() => <div style={{ whiteSpace: 'pre-line' }}>{tStr ?? ''}</div>}
          >
            {tStr ?? '-'}
          </Tooltip>
        );
      },
    },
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
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: {
        showTitle: false,
      },
      render: (value: {} | null | undefined) => (
        <Tooltip
          placement="topLeft"
          title={() => <div style={{ whiteSpace: 'pre-line' }}>{value || '-'}</div>}
        >
          {value}
        </Tooltip>
      ),
    },
    {
      title: '编辑',
      width: 150,
      render: (row: any) => (
        <Fragment>
          <a
            onClick={() => handleDescription({ action: 'edit', details: row, add: false })}
            className={classnames(styles.a_button, styles.a_right_parting)}
          >
            维护
          </a>
          <a
            className={styles.a_button}
            onClick={() =>
              handleData({
                action: 'preview',
                deptNum: row.deptNum,
                deptName: staticState.stationObj[row.deptNum]?.deptName ?? '',
                id: row.id,
              })
            }
          >
            预览
          </a>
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
      <h1 className={styles.title}>可视化台账列表</h1>
      <div className={styles.header}>
        <Input.Search
          onChange={(e) => setSearch(e.target.value)}
          value={search}
          onSearch={onSearch}
          // style={{ width: 300 }}
          className={styles.searchIpt}
          placeholder={'场站编码'}
          allowClear
        />
        <Button type="primary" onClick={() => handleDescription({ action: 'add', add: true })}>
          新建
        </Button>
      </div>
      <Table
        rowKey={'id'}
        size="small"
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

export default SugarHoc(TransformerDistribution);
