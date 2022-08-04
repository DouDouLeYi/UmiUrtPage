import { DatePicker } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import type { Moment } from 'moment';
import type { PropsWithChildren } from 'react';
import TRLabel from '../TRLabel';

interface DatePickerType extends Iprops {
  value?: any;
  onChange?: Function;
  size?: SizeType;
  id: string;
  defaultValue: any;
  placeholder: string;
  format: string;
  showTime: boolean;
}

export const DatePickerComp = (props: PropsWithChildren<DatePickerType>) => {
  const {
    otherAttribute = {},
    value,
    onChange,
    format = 'YYYY-MM-DD',
    placeholder,
    label,
    showTime = false,
  } = props;

  // const isView = props.formContext === 'preview';

  const _handleChange = (date: Moment | null) => {
    onChange?.(date);
  };
  return (
    //@ts-ignore
    <DatePicker
      style={{ width: '100%' }}
      size={'small'}
      value={value}
      showTime={showTime}
      format={format}
      placeholder={placeholder || `请选择${label}`}
      onChange={_handleChange}
      {..._.omit(otherAttribute, ['rules'])}
    />
  );
};

// form 表单包裹组件
const TRDatePicker = (props: Iprops) => {
  if (props.formContext === 'preview' || props?.disabled) {
    return <TRLabel {...props} />;
  }
  return (
    <BaseComponent {...props}>
      {/* @ts-ignore */}
      <DatePickerComp {...props} />
    </BaseComponent>
  );
};
export default TRDatePicker;
