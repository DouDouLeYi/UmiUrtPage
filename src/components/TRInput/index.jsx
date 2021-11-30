import React, { forwardRef, useImperativeHandle, useEffect } from 'react';
import styles from './index.less';
import { Input, InputNumber } from 'antd';
import { useSetState, useDebounce } from 'ahooks';

const TRInput = forwardRef((props = {}, ref) => {
  const [state, setState] = useSetState({
    value: props?.value,
    fixedNum: Math.pow(10, props?.toFixedNum),
    isDecimal: props?.isDecimal || true,
  });
  const debouncedValue = useDebounce(state.value, { wait: 500 });

  useEffect(() => {
    props?.onChange &&
      props?.onChange({ value: debouncedValue, info: props?.info || {}, key: props?.keys });
  }, [debouncedValue]);

  useImperativeHandle(ref, () => {
    return {};
  });

  const onChange = (ele = {}) => {
    let _val = props.type === 'number' ? parseInt(ele) : ele?.target?.value || '';
    setState({
      value: _val,
    });
  };

  return props.type === 'number' ? (
    <InputNumber
      value={state?.value || 0}
      size={props?.size || 'small'}
      disabled={props?.disabled}
      bordered={props?.bordered}
      style={props?.styles || {}}
      min={props.min}
      max={props.max}
      onChange={onChange}
    />
  ) : (
    <Input
      type={props?.type || 'text'}
      value={state?.value}
      placeholder={props?.placeholder || ''}
      style={props?.styles || {}}
      size={props?.size || 'large'}
      defaultValue={props?.defaultValue}
      disabled={props?.disabled}
      bordered={props?.bordered}
      allowClear={props?.allowClear}
      maxLength={props?.maxLength}
      onChange={onChange}
      className={styles.inp}
    />
  );
});

export default TRInput;
