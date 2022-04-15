import { Table } from 'antd';

const TRTable = (props) => {
  return <Table columns={props.columns} dataSource={props.value ?? []} />;
};

export default TRTable;
