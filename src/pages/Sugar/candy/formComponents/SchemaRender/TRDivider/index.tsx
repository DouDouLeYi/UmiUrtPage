import * as React from 'react';
import { Divider } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';

const TRInput = (props: Iprops) => {
  const { otherAttribute = {} } = props;
  return (
    <Divider />
    // <BaseComponent {...props}>
    //   <Divider {...otherAttribute} />
    // </BaseComponent>
  );
};

export default TRInput;
