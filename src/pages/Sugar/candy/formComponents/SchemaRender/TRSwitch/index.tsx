import * as React from 'react';
import { Switch } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';

const TRSwitch = (props: Iprops) => {
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  return (
    <BaseComponent {...props}>
      <Switch size={'small'} />
    </BaseComponent>
  );
};

export default TRSwitch;
