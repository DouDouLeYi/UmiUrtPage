import { DatePicker } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import type { SizeType } from 'antd/lib/config-provider/SizeContext';
import styles from '../../index.less';
import type { Moment } from 'moment';
import type { PropsWithChildren } from 'react';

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
  const isView = props.formContext === 'preview';

  const _handleChange = (date: Moment | null, dateString: string) => {
    // console.log(date);
    // console.log(dateString);
    // onChange?.(e.target.value);
  };
  return (
    <div className={isView ? styles.dis_select : null}>
      <DatePicker
        disabled={isView}
        size={'small'}
        value={value}
        showTime={showTime}
        format={format}
        placeholder={placeholder || `请选择${label}`}
        onChange={_handleChange}
        {..._.omit(otherAttribute, ['rules'])}
      />
    </div>
  );
};

// form 表单包裹组件
const TRDatePicker = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <DatePickerComp {...props} />
    </BaseComponent>
  );
};
export default TRDatePicker;
