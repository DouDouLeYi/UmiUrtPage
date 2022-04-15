import * as React from 'react';
import { Form, Switch } from 'antd';
import type { Iprops } from '../../helper';

const TRSwitch = (props: Iprops) => {
  const { id } = props;
  return (
    <Form.Item name={id}>
      <Switch />
    </Form.Item>
  );
};

export default TRSwitch;
