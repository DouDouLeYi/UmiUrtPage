import * as React from 'react';
import { Form, Input } from 'antd';
import type { Iprops } from '../../helper';

const TRInput = (props: Iprops) => {
  const { id, onChangeFormData } = props;
  return (
    <Form.Item name={id}>
      <Input onChange={(e) => onChangeFormData({ [id]: e.target.value })} />
    </Form.Item>
  );
};

export default TRInput;
