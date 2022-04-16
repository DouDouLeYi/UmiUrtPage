import * as React from 'react';
import { Input } from 'antd';
import TRLabel from '../TRLabel';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';

const TRInput = (props: Iprops) => {
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  return (
    <BaseComponent {...props}>
      <Input />
    </BaseComponent>
  );
};

export default TRInput;
