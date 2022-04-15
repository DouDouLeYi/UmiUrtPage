import * as React from 'react';
import { Input } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';

const TRInput = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <Input />
    </BaseComponent>
  );
};

export default TRInput;
