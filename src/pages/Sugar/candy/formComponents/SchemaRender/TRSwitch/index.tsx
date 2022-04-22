import * as React from 'react';
import { Switch } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';

const TRSwitch = (props: Iprops) => {
  const isView = props.formContext === 'preview';
  return (
    <BaseComponent {...props}>
      <Switch disabled={isView} />
    </BaseComponent>
  );
};

export default TRSwitch;
