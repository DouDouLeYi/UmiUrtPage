import * as React from 'react';
import { Input } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';

const TRInput = (props: Iprops) => {
  const isView = props.formContext === 'preview';
  const { otherAttribute = {}, label } = props;
  return (
    <BaseComponent {...props}>
      <Input placeholder={`请输入${label}`} disabled={isView} {...otherAttribute} />
    </BaseComponent>
  );
};

export default TRInput;
