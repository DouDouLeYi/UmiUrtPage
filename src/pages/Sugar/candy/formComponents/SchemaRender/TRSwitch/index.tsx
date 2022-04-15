import * as React from 'react';
import { Switch } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';

const TRSwitch = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <Switch />
    </BaseComponent>
  );
};

export default TRSwitch;
