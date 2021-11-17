import React, { forwardRef, useImperativeHandle, useEffect } from 'react';
import { Input } from 'antd';
import { useSetState, useDebounce } from 'ahooks';

const TRInput = forwardRef((props = {}, ref) => {
  const [state, setState] = useSetState({
    value: props?.value || '',
    fixedNum: Math.pow(10, props?.toFixed),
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
    let _val = ele?.target?.value || '';
    if (props?.type === 'number') {
      _val =
        props?.toFixed > 0
          ? Math.floor((ele?.target?.value || 0) * state.fixedNum) / state.fixedNum
          : ele?.target?.value || 0;
    }
    setState({
      value: _val,
    });
  };

  const onBlur = () => {
    if (props?.type !== 'number') return;

    let _val = state.value || '';

    if (_val > props?.max) _val = props?.max;
    else if (_val < props?.min) _val = props?.min;

    setState({
      value: _val,
    });
  };

  return (
    <Input
      type={props?.type || 'text'}
      value={state?.value || ''}
      placeholder={props?.placeholder || ''}
      style={props?.styles || {}}
      size={props?.size || 'large'}
      defaultValue={props?.defaultValue}
      disabled={props?.disabled}
      bordered={props?.bordered}
      allowClear={props?.allowClear}
      maxLength={props?.maxLength}
      onChange={onChange}
      onBlur={onBlur}
    />
  );
});

export default TRInput;
