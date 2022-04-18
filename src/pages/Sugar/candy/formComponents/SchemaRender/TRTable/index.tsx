import React, { useState } from 'react';
import { Button } from 'antd';
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
import BaseComponent from '../BaseComponent';
import type { Iprops } from '../../helper';

const TRTable = (props: Iprops) => {
  const { form } = props;
  const [refresh, setrefresh] = useState(1);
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
      <AntdBaseTable
        className={['compact'].join(' ')}
        columns={props.columns ?? []}
        dataSource={data ?? []}
        defaultColumnWidth={200}
        pagination={false}
        useVirtual={true}
        style={{ height: 200, overflow: 'auto' }}
        components={{
          Cell: (row) => {
            return <td>{row.row[row.column.code]}</td>;
          },
        }}
      />
    </BaseComponent>
  );
};

export default TRTable;
