import React, { useEffect, useState, useRef } from 'react';
import { connect } from 'umi';
import { Spin, Popover, Button } from 'antd';
import { useDeepCompareEffect, useUpdateEffect } from 'ahooks';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, ExclamationCircleFilled } from '#/utils/antdIcons';
import TaskCard from './TaskCard';
import DelTask from './components/DelTask';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { getTaskListApi } from '../service.jsx';
import { hasbuttonPermissions } from '@/utils/utils';
import { TYPE_COLOR, COLUMNS_DATA } from './helper';
import { onHandleFilter } from '../helper';
import type { RecordType, clickInfoType } from './helper';
import type { Iprops, pageInfoType } from './helper';
import { OTHER_OBJ } from '../SearchHeader/helper';
import _ from 'lodash';
import styles from './index.less';
import moment from 'moment';

const RightAreaComp: React.FunctionComponent<Iprops> = ({
  taskTableList = {
    list: [],
    currentPage: 1,
    page: 1,
    total: 0,
  },
  filterObj,
  buttonPermissions,
  callBackFresh,
  count,
}) => {
  const [list, setList] = useState<any[]>([]);
  const [pageInfo, setPageInfo] = useState<pageInfoType>();
  const [clickInfo, setClickInfo] = useState<clickInfoType | null>(null);
  const [moreLoading, setMoreLoading] = useState<boolean>(false);
  const [isShowPop, setIsShowPop] = useState<{
    isShow: boolean;
    id: string;
    columnName: string;
  } | null>();
  const pageInfoRef = useRef<pageInfoType>();
  pageInfoRef.current = pageInfo;
  const moreLoadingRef = useRef<boolean>();
  moreLoadingRef.current = moreLoading;
  useEffect(() => {
    window.addEventListener('scroll', onScrollEvent, true);
  }, []);

  useEffect(() => {
    getTaskList();
  }, [pageInfo?.currentPage]);

  useDeepCompareEffect(() => {
    setList(taskTableList.list);
    setPageInfo({
      currentPage: taskTableList.currentPage,
      size: 100,
      page: taskTableList.page,
      total: taskTableList.total,
    });
  }, [taskTableList.list]);

  useUpdateEffect(() => {
    setClickInfo(null);
  }, [filterObj]);

  const clickTable = (row: clickInfoType['row'], clomn: string, title: string) => {
    const newData = _.cloneDeep({ row, clomn, title });
    setClickInfo(newData);
  };
  const handelFreshPage = async () => {
    setClickInfo(null);
    callBackFresh && callBackFresh();
  };
  const getTaskList = async () => {
    if ((pageInfoRef.current?.currentPage ?? 1) === (1 || undefined)) return;
    setMoreLoading(true);
    setClickInfo(null);
    const res: any = await getTaskListApi({
      ...onHandleFilter(filterObj),
      ..._.omit(pageInfo, ['total', 'page']),
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setList([...list, ...(res?.data?.list ?? [])]);
    }
    setMoreLoading(false);
  };
  const handelDel = (id: string) => {
    DelTask.show(id, handelFreshPage);
  };
  const onScrollEvent = (e) => {
    const node = document.getElementsByClassName('view_table')[0];
    if (e.srcElement === node) {
      if (Math.ceil(node.scrollTop) + node.clientHeight === node.scrollHeight) {
        if (
          // @ts-ignore
          pageInfoRef.current?.currentPage >=
          // @ts-ignore
          pageInfoRef.current?.page
        )
          return;
        if (moreLoadingRef.current) return;
        setPageInfo({
          currentPage: (pageInfoRef.current?.currentPage ?? 1) + 1,
          size: pageInfoRef.current?.size ?? 100,
          page: pageInfoRef.current?.page ?? 1,
          total: pageInfoRef.current?.total || 0,
        });
      }
    }
  };
  const showPopover = (e, id, columnName) => {
    if (e.target.scrollWidth > e.target.clientWidth) {
      setIsShowPop({ isShow: true, id, columnName });
    } else {
      setIsShowPop(null);
    }
  };
  const handleVisibleChange = (newVisible: boolean) => {
    // @ts-ignore
    setIsShowPop({ ...isShowPop, isShow: newVisible });
  };
  const tableColumns: RecordType['column'][] = COLUMNS_DATA.map((item) => {
    switch (item.code) {
      case 'createAtTime':
        return {
          ...item,
          render: (value, record) => {
            return `${value ? moment(value).format('MM/DD') : '--'} ${
              record.completeTime ? `- ${moment(record.completeTime).format('MM/DD')}` : ''
            }`;
          },
        };
      case 'regionName':
      case 'farmName':
      case 'taskName':
        return {
          ...item,
          render: (value, record) => {
            return (
              <div
                className={`${styles.oneCell} ${styles.isClickCell} ${
                  record.id === clickInfo?.row?.id &&
                  clickInfo?.clomn === item.code &&
                  styles.oneCellClixck
                }`}
                onClick={() => clickTable(record, item.code, value)}
              >
                <Popover
                  content={value}
                  color="#222629"
                  visible={
                    isShowPop?.isShow &&
                    isShowPop?.id === record.id &&
                    item.code === isShowPop?.columnName
                  }
                  onVisibleChange={handleVisibleChange}
                  overlayInnerStyle={{ borderRadius: '5px' }}
                >
                  <div
                    style={{
                      color: '#18A0FB',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    onMouseEnter={(e) => showPopover(e, record.id, item.code)}
                    onMouseLeave={() => setIsShowPop(null)}
                  >
                    {value}
                  </div>
                </Popover>
              </div>
            );
          },
        };
      case 'operatorName':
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
              <span
                style={{
                  color: '#18A0FB',
                }}
              >
                {value}
              </span>
            </div>
          ),
        };
      case 'taskType':
        return {
          ...item,
          render: (value, record) => {
            return TYPE_COLOR.map((v) => {
              if (v.taskType === value) {
                return (
                  <div className={styles.oneCell}>
                    <div
                      className={styles.tag}
                      style={{
                        backgroundColor: v.bgColor,
                        color: v.color,
                      }}
                    >
                      {v.type}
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
            let str = '';
            OTHER_OBJ.taskStatusList.forEach((item) => {
              if (item.code === value) {
                str = item.name;
                return;
              }
            });
            if (record.late) {
              return (
                <div className={styles.oneCell}>
                  <div style={{ paddingLeft: '20px' }}>
                    <span>{str}</span>
                    <Popover
                      content={'已超期'}
                      color="#222629"
                      overlayInnerStyle={{ borderRadius: '5px' }}
                    >
                      <ExclamationCircleFilled style={{ color: '#FD4F43', marginLeft: '10px' }} />
                    </Popover>
                  </div>
                </div>
              );
            }
            return <span>{str}</span>;
          },
        };
      case 'operationDel':
        return {
          ...item,
          render: (value, record) => {
            switch (record.status) {
              case '0':
                return (
                  <div className={`${styles.oneCell} ${styles.isClickCell}`}>
                    {hasbuttonPermissions(buttonPermissions, 'LoadSourcesCalendarDelete') ? (
                      <span style={{ color: '#18A0FB' }} onClick={() => handelDel(record.id)}>
                        删除
                      </span>
                    ) : (
                      <Button type="text" disabled>
                        删除
                      </Button>
                    )}
                  </div>
                );
              default:
                return null;
            }
          },
        };
      default:
        return item;
    }
  });
  function _renderComp() {
    return (
      <>
        <div className={styles.header}>
          <div className={styles.words}>任务列表({count})</div>
          {/* <div className={styles.add}>
            <PlusCircleOutlined />
            <span style={{ marginLeft: '10px', fontSize: '14px' }}>新建</span>
          </div> */}
        </div>
        <div className={styles.viewTableContainer}>
          <div className={styles.viewTable}>
            <AntdBaseTable
              columns={tableColumns}
              primaryKey={'id'}
              defaultColumnWidth={100}
              className={`${styles.table_list} dark view_table`}
              dataSource={list}
              pagination={false}
              useVirtual={true}
              emptyCellHeight={300}
              style={{ overflow: 'auto' }}
              components={{
                Row: ({ row, rowIndex, trProps }) => {
                  return <tr {...trProps} data-tr-key={row.status} />;
                },
              }}
            />
            {moreLoading ? (
              <div className={styles.more_loading}>
                <Spin size="small" />
              </div>
            ) : null}
          </div>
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
// @ts-ignore
export default connect(({ global }) => ({
  buttonPermissions: global?.configure?.buttonPermissions || [],
}))(RightAreaComp);
