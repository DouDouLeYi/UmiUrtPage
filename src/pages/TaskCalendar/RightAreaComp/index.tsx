import React, { useEffect, useState, useRef } from 'react';
import { Spin, Popover } from 'antd';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, ExclamationCircleFilled } from '#/utils/antdIcons';
import TaskCard from './TaskCard';
import DelTask from './components/DelTask';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import TRDefault from '#/components/TRTheme/TRDefault';
import { getTaskListApi } from '../service.jsx';
import { TYPE_COLOR, COLUMNS_DATA } from './helper';
import type { RecordType, clickInfoType } from './helper';
import type { Iprops, pageInfoType } from './helper';
import _ from 'lodash';
import styles from './index.less';

const RightAreaComp: React.FunctionComponent<Iprops> = ({
  taskTableList = {
    list: [],
    pageNum: 1,
    total: 0,
  },
  filterObj,
}) => {
  const [list, setList] = useState<any[]>(taskTableList.list);
  const [pageInfo, setPageInfo] = useState<pageInfoType>({
    pageNum: taskTableList.pageNum,
    pageSize: 30,
    total: taskTableList.total,
  });
  const [errMsg, setErrMsg] = useState<string>();
  const [clickInfo, setClickInfo] = useState<clickInfoType | null>(null);
  const [moreLoading, setMoreLoading] = useState<boolean>(false);
  const [pageLoading, setPageLoading] = useState<boolean>(false);
  const [freshPage, setFreshPage] = useState<Object>({});
  const pageInfoRef = useRef<pageInfoType>();
  pageInfoRef.current = pageInfo;
  const moreLoadingRef = useRef<boolean>();
  moreLoadingRef.current = moreLoading;
  useEffect(() => {
    window.addEventListener('scroll', onScrollEvent, true);
  }, []);

  useEffect(() => {
    getTaskList();
  }, [pageInfo.pageNum]);

  useEffect(() => {
    handelFreshPage();
  }, [freshPage]);

  const clickTable = (row: object, clomn: string, title: string) => {
    setClickInfo({ row, clomn, title });
  };
  const handelFreshPage = async () => {
    if (pageInfoRef.current?.pageNum === 1) return;
    setPageLoading(true);
    const res: any = await getTaskListApi({ ...filterObj, pageNum: 1, pageSize: 30 });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setList([...(res?.data?.list ?? [])]);
      setPageInfo({
        pageNum: 1,
        pageSize: 30,
        total: res?.data.total ?? 0,
      });
    } else {
      setList([]);
      setErrMsg(res?.message || '请求失败');
    }
    setPageLoading(false);
  };
  const getTaskList = async () => {
    if (pageInfoRef.current?.pageNum === 1) return;
    setMoreLoading(true);
    const res: any = await getTaskListApi({ ...filterObj, ...pageInfo });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setList([...list, ...(res?.data?.list ?? [])]);
    }
    setMoreLoading(false);
  };
  const handelDel = (id: string) => {
    DelTask.show(id, setFreshPage);
  };
  const onScrollEvent = (e) => {
    const node = document.getElementsByClassName('view_table')[0];
    if (e.srcElement === node) {
      if (Math.ceil(node.scrollTop) + node.clientHeight === node.scrollHeight) {
        if (
          // @ts-ignore
          pageInfoRef.current?.pageNum >=
          // @ts-ignore
          Math.ceil(pageInfoRef.current?.total / pageInfoRef.current?.pageSize)
        )
          return;
        if (moreLoadingRef.current) return;
        setPageInfo({
          pageNum: (pageInfoRef.current?.pageNum ?? 1) + 1,
          pageSize: pageInfoRef.current?.pageSize ?? 30,
          total: pageInfoRef.current?.total || 0,
        });
      }
    }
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
              className={`${styles.oneCell} ${styles.isClickCell} ${
                record.id === clickInfo?.row?.id &&
                clickInfo?.clomn === item.code &&
                styles.oneCellClixck
              }`}
              onClick={() => clickTable(record, item.code, value)}
            >
              <Popover content={value} color="#222629" overlayInnerStyle={{ borderRadius: '5px' }}>
                <div
                  style={{
                    color: '#18A0FB',
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {value}
                </div>
              </Popover>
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
                    <ExclamationCircleFilled style={{ color: '#FD4F43', marginLeft: '10px' }} />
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
                <div className={`${styles.oneCell} ${styles.isClickCell}`}>
                  <span style={{ color: '#18A0FB' }} onClick={() => handelDel(record.id)}>
                    删除
                  </span>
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
  function _renderComp() {
    if (pageLoading) {
      return (
        <div className={styles.page_loading}>
          <Spin />
        </div>
      );
    }
    if (errMsg) {
      return <TRDefault message={errMsg} />;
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
        <div className={styles.viewTableContainer}>
          <div className={styles.viewTable} id="table_container">
            <AntdBaseTable
              columns={tableColumns}
              primaryKey={'id '}
              defaultColumnWidth={100}
              className={`${styles.table_list} dark view_table`}
              dataSource={list}
              pagination={false}
              useOuterBorder={true}
              useVirtual={true}
              style={{ overflow: 'auto' }}
              components={{
                Row: ({ row, rowIndex, trProps }) => {
                  return <tr {...trProps} data-tr-key={row.status} />;
                },
              }}
            />
          </div>
          {moreLoading ? (
            <div className={styles.noData}>
              <Spin size="small" />
            </div>
          ) : null}
        </div>
        {clickInfo?.row?.id ? (
          <TaskCard
            clickInfo={clickInfo}
            setClickInfo={() => {
              setClickInfo(null);
            }}
          />
        ) : null}
      </>
    );
  }
  return <section className={styles.rightwrap}>{_renderComp()}</section>;
};
export default RightAreaComp;
