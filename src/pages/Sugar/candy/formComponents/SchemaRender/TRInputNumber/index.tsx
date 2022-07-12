import React, { useEffect } from 'react';
import { InputNumber } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import TRLabel from '../TRLabel';

interface TRInputNumberType extends Iprops {
  value?: any;
  onChange?: Function;
  size?: SizeType;
  placeholder?: string;
  id: string;
}

export const InputNumberComp: React.FC<TRInputNumberType> = (props) => {
  const { otherAttribute = {}, value, onChange, placeholder, label = '' } = props;
  const _handleChange = (value: any) => {
    onChange?.(value);
  };
  return (
    <InputNumber
      {..._.omit(otherAttribute, ['rules'])}
      value={value}
      onChange={_handleChange}
      size={'small'}
      placeholder={placeholder || `请选择${label}`}
      style={{ width: '100%' }}
    />
  );
};

// form 表单包裹组件
const TRInputNumber = (props: TRInputNumberType) => {
  if (props.formContext === 'preview') {
    return <TRLabel {...props} />;
  }
  return (
    <BaseComponent {...props}>
      <InputNumberComp {...props} />
    </BaseComponent>
  );
};
export default TRInputNumber;
