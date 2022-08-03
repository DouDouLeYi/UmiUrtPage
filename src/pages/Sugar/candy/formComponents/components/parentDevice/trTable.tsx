/*
 * @Description: 父级设备 - 表格
 * @Autor: zhangzhihao
 * @Date: 2022-07-28 15:16:10
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-08-03 17:04:32
 */
import type { PropsWithChildren, Key } from 'react';
import { useState, forwardRef, useImperativeHandle } from 'react';
import styles from './index.less';
import { Spin, Input, Table, Empty, Tooltip } from 'antd';
import { listParentAssets } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts';

interface ModalRenderProps {
  assetnum: string;
  udbelong: string;
}

const { Search } = Input;
let treeData = {};

const TrTable = (props: PropsWithChildren<ModalRenderProps>, ref) => {
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [dataSource, setDataSource] = useState([]);
  const columns = [
    {
      key: 'description',
      title: '设备名称',
      dataIndex: 'description',
      width: 150,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className={styles.overflow_text}>{text ?? '-'}</span>
        </Tooltip>
      ),
    },
    {
      key: 'assetnum',
      title: '设备编号',
      dataIndex: 'assetnum',
      width: 150,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className={styles.overflow_text}>{text ?? '-'}</span>
        </Tooltip>
      ),
    },
    {
      key: 'unittype',
      title: '设备编号',
      dataIndex: 'unittype',
      width: 150,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className={styles.overflow_text}>{text ?? '-'}</span>
        </Tooltip>
      ),
    },
    {
      key: 'manufacturer',
      title: '生产厂家',
      dataIndex: 'manufacturer',
      width: 150,
      render: (text: string) => (
        <Tooltip title={text}>
          <span className={styles.overflow_text}>{text ?? '-'}</span>
        </Tooltip>
      ),
    },
  ];

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  useImperativeHandle(ref, () => {
    return {
      fetchData,
      selectedRows,
    };
  });

  const fetchData = async (data, newPagination, keyWord = '') => {
    setLoading(true);
    let page: any = {};
    if (data) {
      treeData = { ...data };
      page = { current: 1, pageSize: 10, total: 0 };
    }
    if (newPagination) {
      page = { ...newPagination };
    }

    const params = {
      deptNum: '',
      tableId: '15',
      formId: 40,
      selectType: 'edit',
      assetnum: props.assetnum,
      methodType: '',
      filterParam: { location: '', udbelong: '' },
      extendParam: {},
      currentPage: page.current,
      size: page.pageSize,
      ...treeData,
      keyWord,
    };
    const res = await listParentAssets(params);
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setDataSource(res?.dataList ?? []);
      setPagination({ current: res.currentPage, pageSize: res.size, total: res.total });
      setSelectedRowKeys([]);
      setSelectedRows([]);
    }
  };

  const onSearch = (value: string) => {
    fetchData(undefined, { current: 1, pageSize: 10 }, value);
  };

  const handleTableChange = (newPagination) => {
    fetchData(undefined, newPagination);
  };

  const onSelectChange = (newSelectedRowKeys: Key[], newSelectedRows) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(newSelectedRows);
  };
  const rowSelection = {
    // type: 'radio',
    selectedRowKeys,
    onChange: onSelectChange,
  };

  return (
    <Spin spinning={loading}>
      <div className={styles.tableBox}>
        <div className={styles.searchBox}>
          <Search
            className={styles.tr_search}
            style={{ width: '360px' }}
            allowClear={true}
            placeholder="请输入搜索内容"
            onSearch={onSearch}
          />
        </div>
        <Table
          size="small"
          locale={{ emptyText: <Empty /> }}
          rowKey={(record: any) => record.assetnum}
          rowSelection={rowSelection}
          columns={columns}
          dataSource={dataSource}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 600, y: 300 }}
        />
      </div>
    </Spin>
  );
};
export default forwardRef(TrTable);
