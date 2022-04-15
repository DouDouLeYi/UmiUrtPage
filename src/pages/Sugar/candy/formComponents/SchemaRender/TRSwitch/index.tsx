import * as React from 'react';
import { Form, Switch } from 'antd';
import type { Iprops } from '../../helper';

const TRSwitch = (props: Iprops) => {
  const { id, onChangeFormData } = props;

  return (
    <Form.Item name={id}>
      <Switch onChange={(checked, e) => onChangeFormData({ [id]: checked })} />
    </Form.Item>
  );
};

export default TRSwitch;
