import * as React from 'react';
import { Input } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';

const TRInput = (props: Iprops) => {
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  const { otherAttribute = {}, label } = props;
  return (
    <BaseComponent {...props}>
      <Input placeholder={`请输入${label}`} {...otherAttribute} />
    </BaseComponent>
  );
};

export default TRInput;
