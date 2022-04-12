import React, { useState, useEffect, useMemo } from 'react';
import { Table } from 'antd';
import { VList } from './components/Vlist';
import type { objDataType } from './helper';
import { tableColumn, tempDataSource } from './helper';
import styles from './index.less';

interface GroupTableProps {
  showTableHeader?: boolean; // 是否展示 table header
}

const GroupTable = (props: GroupTableProps) => {
  const { showTableHeader } = props;
  console.log(showTableHeader);

  const [dataSource, setDataSource] = useState<objDataType[]>([]);

  useEffect(() => {
    console.log('执行');

    setDataSource(tempDataSource);
  }, [Math.random()]);

  const vc = useMemo(() => {
    return VList({
      height: '300px', // 此值和scrollY值相同. 必传.
      vid: 'second',
      resetTopWhenDataChange: true,
    });
  }, []);

  return (
    <section className={styles.tablewrapper}>
      <Table
        columns={tableColumn}
        dataSource={dataSource}
        pagination={false}
        scroll={{ y: '300px' }}
        rowKey={'company_name'}
        components={vc}
        className={!showTableHeader ? styles.hideheader : ''}
      />
    </section>
  );
};

export default GroupTable;
