import * as React from 'react';
import { Table } from 'antd';

const TRTable = (props) => {
  return <Table columns={props.columns} dataSource={[]} />;
};

export default TRTable;
