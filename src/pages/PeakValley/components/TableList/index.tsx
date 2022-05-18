import React, { useEffect, useState } from 'react';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
import type { RecordType, tableType } from './helper';
import styles from './index.less';
import moment from 'moment';

const TableList: React.FC<tableType> = ({ title, list, columns, rowKey }) => {
  const [dataList, setDataList] = useState(list);
  useEffect(() => {
    setDataList(list);
  }, [list]);
  const renderViewTableTd = (record: RecordType) => {
    const { column, rowIndex = 0 } = record;
    const rowData = dataList[rowIndex];
    if (column.type === 'date') {
      return <div>{moment(rowData[column.code]).format('MM月DD日')}</div>;
    } else if (column.type === 'time') {
      return <div>{moment(rowData[column.code]).format('HH:mm')}</div>;
    } else {
      return <div>{rowData[column.code]}</div>;
    }
  };
  return (
    <div className={styles.tableListContainer}>
      <div className={styles.title}>{title}</div>
      <div className={styles.viewTable}>
        <AntdBaseTable
          columns={columns}
          rowKey={rowKey}
          className={`${styles.table_list} dark`}
          dataSource={list ?? []}
          pagination={false}
          useVirtual={true}
          components={{
            Cell: (record: any) => {
              return <td {...(record?.tdProps || {})}>{renderViewTableTd(record)}</td>;
            },
          }}
          style={{ overflow: 'auto' }}
        />
      </div>
    </div>
  );
};

export default TableList;
