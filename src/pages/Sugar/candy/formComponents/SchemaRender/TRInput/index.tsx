import * as React from 'react';
import { Form, Input } from 'antd';
import type { Iprops } from '../../helper';

const TRInput = (props: Iprops) => {
  const { id } = props;
  return (
    <Form.Item name={id}>
      <Input />
    </Form.Item>
  );
};

export default TRInput;
