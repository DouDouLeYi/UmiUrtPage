import React, { useEffect } from 'react';
import { Switch } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import TRLabel from '../TRLabel';
import emitter from '#/utils/events.js';
import { useUpdateEffect } from 'ahooks';

// form 表单包裹组件
const TRSwitch = (props: Iprops) => {
  const { form, id = '', otherAttribute } = props;
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  useUpdateEffect(() => {
    const _v = form?.getFieldValue(id) ?? '';
    if (otherAttribute?.linkageChecked) {
      emitter.emit('linkage_checked', otherAttribute.emitId, _v);
      emitter.emit('isRequired', otherAttribute.emitId, _v);
    }
  }, []);
  const handleChange = (checked: boolean) => {
    if (otherAttribute?.linkageChecked) {
      emitter.emit('linkage_checked', otherAttribute.emitId, checked);
      emitter.emit('isRequired', otherAttribute.emitId, checked);
    }
  };
  return (
    <BaseComponent {...props}>
      <Switch size={'small'} onChange={handleChange} />
    </BaseComponent>
  );
};

export default TRSwitch;
