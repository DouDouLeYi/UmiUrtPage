import React, { useState } from 'react';
import { Button, Table } from 'antd';
import BaseComponent from '../BaseComponent';
import type { Iprops } from '../../helper';

const TRTable = (props: Iprops) => {
  const { form } = props;
  const [refresh, setrefresh] = useState(1);
  console.log(props);

  console.log(form?.getFieldsValue(true));

  const data = form?.getFieldValue(props.id);

  const setData = () => {
    const dataNew = data;
    dataNew.push({
      label: 'ces',
      value: '111',
    });
    form?.setFieldsValue({
      [props.id]: dataNew,
      newatt: 'calcCenter',
    });
    setrefresh((v) => v + 1);
  };
  return (
    <BaseComponent {...props}>
      {/* <Button onClick={() => setData()}>测试修改数据</Button>
      <p>我还有其他组件,我也受表单域</p> */}
      <Table columns={props.columns} dataSource={data || []} />
    </BaseComponent>
  );
};

export default TRTable;
