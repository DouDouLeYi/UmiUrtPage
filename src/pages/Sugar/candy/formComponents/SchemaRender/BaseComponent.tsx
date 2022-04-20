import * as React from 'react';
import { Form } from 'antd';
import type { Iprops } from '../helper';

const BaseComponent = (props: Iprops) => {
  const { label, id, formContext, otherAttribute } = props;
  return (
    <Form.Item
      label={label ? label + ' :' : ''}
      name={id}
      {...(formContext === 'preview' ? {} : otherAttribute || {})}
    >
      {props?.children}
    </Form.Item>
  );
};

export default BaseComponent;
