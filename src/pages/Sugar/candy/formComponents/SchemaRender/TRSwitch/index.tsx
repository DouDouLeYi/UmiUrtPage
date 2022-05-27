import * as React from 'react';
import { Switch } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';

export const SwitchComp = (props: Iprops) => {
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  return <Switch size={'small'} />;
};

// form 表单包裹组件
const TRSwitch = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <SwitchComp {...props} />
    </BaseComponent>
  );
};

export default TRSwitch;
