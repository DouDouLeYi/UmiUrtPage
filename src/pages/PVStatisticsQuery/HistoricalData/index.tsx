import { Button, Table } from 'antd';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useEffect } from 'react';
import { useTRState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import cls from 'classnames';
import styles from './index.less';

function index(props) {
  const [state, setState] = useTRState({
    loading: false,
    dataList: [],
    errorMessage: '',
    type: 'list',
  });
  const options = [
    { label: '曲线', value: 'quxian' },
    { label: '列表', value: 'list' },
  ];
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

  const onChange = (type: any) => {
    setState({ type });
  };

  useEffect(() => {
    onFetch();
  }, []);

  const Header = (
    <div className={styles.rightHeader}>
      <span className={styles.tabs}>
        {options.map((item: any) => {
          return (
            <div
              key={item.value}
              className={cls({
                [styles.tabItem]: true,
                [styles.checked]: item.value === state.type,
              })}
              onClick={() => onChange(item.value)}
            >
              {item.label}
            </div>
          );
        })}
      </span>
      <Button
        type="link"
        className={styles.exportButton}
        icon={<img style={{ marginRight: 8 }} src={exportIcon} width={12} height={12} />}
      >
        导出
      </Button>
    </div>
  );

  return (
    <>
      {state.type === 'quxian' && <>{Header}7</>}
      {state.type === 'list' && (
        <>
          {Header}
          <Table
            loading={state.loading}
            className={styles.datatable}
            columns={columns}
            dataSource={state.dataList}
            pagination={{ pageSize: 13 }}
            scroll={{ x: 'max-content' }}
          />
        </>
      )}
    </>
  );
}

export default index;
