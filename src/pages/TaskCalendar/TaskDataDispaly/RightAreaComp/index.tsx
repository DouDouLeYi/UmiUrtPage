import React, { useEffect, useState } from 'react';
import { Skeleton, Spin } from 'antd';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, ExclamationCircleOutlined, CloseOutlined } from '#/utils/antdIcons';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { getTaskListApi } from '../../service';
import { TYPE_COLOR } from './helper';
import type { RecordType } from './helper';
import type { Iprops, taskInfoType } from './helper';
import styles from './index.less';

const RightAreaComp: React.FunctionComponent<Iprops> = (props) => {
  const { tableLoading, isLoading, initLoding } = props;
  const [taskListInfo, setTaskListInfo] = useState<taskInfoType>();
  const [clickInfo, setClickInfo] = useState<{ id: string; clomn: string } | null>(null);
  useEffect(() => {
    getTaskList();
  }, []);
  const clickTable = (id: string, clomn: string) => {
    setClickInfo({ id, clomn });
  };
  const getTaskList = async () => {
    setTaskListInfo({ loading: true });
    const res: any = await getTaskListApi();
    if (res?.statusCode === HttpCode.SUCCESS) {
      setTaskListInfo({ loading: false, list: res?.data ?? [] });
    } else {
      setTaskListInfo({ loading: false, errMsg: res?.message || '请求失败' });
    }
  };
  const columns: RecordType['column'][] = [
    {
      name: '日期',
      code: 'date',
      align: 'center',
    },
    {
      name: '区域',
      code: 'rateName',
      align: 'center',
      width: 200,
      render: (value, record) => (
        <div
          className={`${styles.oneCell} ${
            record.id === clickInfo?.id && clickInfo?.clomn === 'rateName' && styles.oneCellClixck
          }`}
          onClick={() => clickTable(record.id, 'rateName')}
        >
          <span style={{ color: '#18A0FB' }}>{value}</span>
        </div>
      ),
    },
    {
      name: '场站',
      code: 'intervalTime',
      align: 'center',
      width: 200,
      render: (value, record) => (
        <div
          className={`${styles.oneCell} ${
            record.id === clickInfo?.id &&
            clickInfo?.clomn === 'intervalTime' &&
            styles.oneCellClixck
          }`}
          onClick={() => clickTable(record.id, 'intervalTime')}
        >
          <span style={{ color: '#18A0FB' }}>{value}</span>
        </div>
      ),
    },
    {
      name: '任务',
      code: 'electricityPrice',
      align: 'center',
      render: (value, record) => (
        <div
          className={`${styles.oneCell} ${
            record.id === clickInfo?.id &&
            clickInfo?.clomn === 'electricityPrice' &&
            styles.oneCellClixck
          }`}
          onClick={() => clickTable(record.id, 'electricityPrice')}
        >
          <span style={{ color: '#18A0FB' }}>{value}</span>
        </div>
      ),
    },
    {
      name: '类型',
      code: 'type',
      align: 'center',
      width: 70,
      render: (value, record) => {
        return TYPE_COLOR.map((item) => {
          if (item.type === value) {
            return (
              <div className={styles.oneCell}>
                <div
                  className={styles.tag}
                  style={{
                    backgroundColor: item.bgColor,
                    color: item.color,
                  }}
                >
                  {value}
                </div>
              </div>
            );
          }
        });
      },
    },
    {
      name: '状态',
      code: 'status',
      align: 'center',
      render: (value, record) => {
        if (record.overDate) {
          return (
            <div className={styles.oneCell}>
              <div style={{ paddingLeft: '20px' }}>
                <span>{value}</span>
                <ExclamationCircleOutlined
                  style={{ color: '#FD4F43', marginLeft: '10px' }}
                  onClick={() => setClickInfo(null)}
                />
              </div>
            </div>
          );
        }
        return <span>{value}</span>;
      },
    },
    {
      name: '负责人',
      code: 'fuzeren',
      align: 'center',
      width: 70,
      render: (value, record) => (
        <div
          className={`${styles.oneCell} ${
            record.id === clickInfo?.id && clickInfo?.clomn === 'fuzeren' && styles.oneCellClixck
          }`}
          onClick={() => clickTable(record.id, 'fuzeren')}
        >
          <span style={{ color: '#18A0FB' }}>{value}</span>
        </div>
      ),
    },
    {
      name: '操作',
      code: 'operationDel',
      align: 'center',
      width: 80,
      render: (value, record) => (
        <div className={styles.oneCell}>
          <span style={{ color: '#18A0FB' }}>删除</span>
        </div>
      ),
    },
  ];

  function _renderComp() {
    if (tableLoading || isLoading || initLoding) {
      return <Skeleton active paragraph={{ rows: 24 }} />;
    }
    if (taskListInfo?.loading) {
      return (
        <div className={styles.taskLoading}>
          <Spin />
        </div>
      );
    }
    return (
      <>
        <div className={styles.header}>
          <div className={styles.words}>任务列表</div>
          <div className={styles.add}>
            <PlusCircleOutlined />
            <span style={{ marginLeft: '10px', fontSize: '14px' }}>新建</span>
          </div>
        </div>
        <div className={styles.viewTable}>
          <AntdBaseTable
            columns={columns}
            primaryKey={'id '}
            defaultColumnWidth={100}
            className={`${styles.table_list} dark`}
            dataSource={taskListInfo?.list ?? []}
            pagination={false}
            useVirtual={true}
            style={{ overflow: 'auto' }}
            components={{
              Row: ({ row, rowIndex, trProps }) => {
                return <tr {...trProps} data-tr-key={row.status} />;
              },
            }}
          />
        </div>
        {clickInfo?.id ? (
          <div className={styles.otherInfo}>
            <div className={styles.otherInfo_header}>
              <div className={styles.title}>title</div>
              <CloseOutlined
                style={{ color: '#A7A8A9', cursor: 'pointer', fontSize: '16px' }}
                onClick={() => setClickInfo(null)}
              />
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return <section className={styles.rightwrap}>{_renderComp()}</section>;
};

export default RightAreaComp;
