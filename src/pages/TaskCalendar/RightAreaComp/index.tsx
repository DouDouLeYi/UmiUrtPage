import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Spin } from 'antd';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, ExclamationCircleOutlined, CloseOutlined } from '#/utils/antdIcons';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { getTaskListApi } from '../service.jsx';
import { TYPE_COLOR, COLUMNS_DATA } from './helper';
import type { RecordType, clickInfoType } from './helper';
import type { Iprops, taskInfoType } from './helper';
import _ from 'lodash';
import styles from './index.less';

const RightAreaComp: React.FunctionComponent<Iprops> = ({ filterObj }) => {
  const [list, setList] = useState<any[]>([]);
  const [pageNum, setPageNum] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [errMsg, setErrMsg] = useState<string>();
  const [clickInfo, setClickInfo] = useState<clickInfoType | null>(null);
  const [testLoading, setTestLoading] = useState<boolean>(false);
  const loadingRef = useRef<boolean>();
  loadingRef.current = testLoading;
  const pageNumRef = useRef<number>(1);
  pageNumRef.current = pageNum;
  useEffect(() => {
    window.addEventListener('scroll', onScrollEvent, true);
  }, []);
  useEffect(() => {
    getTaskList();
  }, [pageNum]);

  const clickTable = (id: string, clomn: string, title: string) => {
    setClickInfo({ id, clomn, title });
  };
  const getTaskList = async () => {
    const res: any = await getTaskListApi(pageNum);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setList([...list, ...(res?.data?.list ?? [])]);
      setTotal(res?.data?.total ?? 0);
    } else {
      setErrMsg(res?.message || '请求失败');
    }
    setTestLoading(false);
  };
  const tableColumns: RecordType['column'][] = COLUMNS_DATA.map((item) => {
    switch (item.code) {
      case 'rateName':
      case 'intervalTime':
      case 'fuzeren':
      case 'electricityPrice':
        return {
          ...item,
          render: (value, record) => (
            <div
              className={`${styles.oneCell} ${
                record.id === clickInfo?.id &&
                clickInfo?.clomn === item.code &&
                styles.oneCellClixck
              }`}
              onClick={() => clickTable(record.id, item.code, value)}
            >
              <span style={{ color: '#18A0FB' }}>{value}</span>
            </div>
          ),
        };
      case 'type':
        return {
          ...item,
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
        };
      case 'status':
        return {
          ...item,
          render: (value, record) => {
            if (record.overDate) {
              return (
                <div className={styles.oneCell}>
                  <div style={{ paddingLeft: '20px' }}>
                    <span>{value}</span>
                    <ExclamationCircleOutlined style={{ color: '#FD4F43', marginLeft: '10px' }} />
                  </div>
                </div>
              );
            }
            return <span>{value}</span>;
          },
        };
      case 'operationDel':
        return {
          ...item,
          render: (value, record) => {
            if (record.status === '任务创建') {
              return (
                <div className={styles.oneCell}>
                  <span style={{ color: '#18A0FB' }}>删除</span>
                </div>
              );
            }
            return null;
          },
        };
      default:
        return item;
    }
  });

  const onScrollEvent = (e) => {
    const node = document.getElementsByClassName('view_table')[0];
    if (Math.ceil(node.scrollTop) + node.clientHeight === node.scrollHeight) {
      if (pageNumRef.current > 3) return;
      setTestLoading(true);
      setPageNum((pageNum) => pageNum + 1);
    }
  };
  function _renderComp() {
    return (
      <>
        <div className={styles.header}>
          <div className={styles.words}>任务列表</div>
          <div className={styles.add}>
            <PlusCircleOutlined />
            <span style={{ marginLeft: '10px', fontSize: '14px' }}>新建</span>
          </div>
        </div>
        <div className={styles.viewTableContainer}>
          <div className={styles.viewTable}>
            <AntdBaseTable
              columns={tableColumns}
              primaryKey={'id '}
              defaultColumnWidth={100}
              className={`${styles.table_list} dark view_table`}
              dataSource={list}
              pagination={false}
              //useVirtual={true}
              style={{ overflow: 'auto' }}
              components={{
                Row: ({ row, rowIndex, trProps }) => {
                  return <tr {...trProps} data-tr-key={row.status} />;
                },
              }}
            />
          </div>
          {testLoading ? (
            <div className={styles.noData}>
              <Spin />
            </div>
          ) : null}
          {pageNum > 3 ? <div>到底啦</div> : null}
        </div>

        {clickInfo?.id ? (
          <div className={styles.otherInfo}>
            <div className={styles.otherInfo_header}>
              <div className={styles.title}>{clickInfo?.title}</div>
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
